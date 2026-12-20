import { BIRD, BOX, CATS, DOG, PLAYER, POSSUM, drawSprite, spriteSize, type Sprite } from '../pixel';
import type { GameApi } from '../types';

/**
 * Rescue Run: animales perdidos andan por el mapa. Acercate para que te sigan (hasta 3 a la vez)
 * y llevalos a la caja. Cuatro niveles que se desbloquean rescatando 5 en el anterior:
 *   Cuarto · Noche (poca luz, aparece una zarigüeya) · Lluvia (los gatos se esconden)
 *   · Patio (perros que ayudan y un pájaro que solo se deja agarrar si te quedás quieto).
 * Teclado: flechas o WASD. Mouse o dedo: tocá o arrastrá hacia donde querés ir. 40 segundos.
 */
const W = 240;
const H = 150;
const DURATION = 40;
const MAX_FOLLOW = 3;
const UNLOCK = 5;

type Species = 'cat' | 'dog' | 'possum' | 'bird';
type LevelId = 'room' | 'night' | 'rain' | 'yard';
const LEVELS: { id: LevelId; name: string; desc: string }[] = [
  { id: 'room', name: 'Cuarto', desc: 'Gatitos sueltos por el cuarto. Algunos son asustadizos.' },
  { id: 'night', name: 'Noche', desc: 'Solo ves cerca tuyo. Dicen que de noche aparece una zarigüeya.' },
  { id: 'rain', name: 'Lluvia', desc: 'Los gatos se esconden de la lluvia y solo los ves de cerca.' },
  { id: 'yard', name: 'Patio', desc: 'Un perro que te sigue calma a los asustadizos. Hay un pájaro, quedate quieto a su lado.' },
];
const POINTS: Record<Species, number> = { cat: 10, dog: 20, possum: 30, bird: 30 };
const SPRITE: Record<Exclude<Species, 'cat'>, Sprite> = { dog: DOG, possum: POSSUM, bird: BIRD };

type Animal = {
  kind: Species; x: number; y: number; vx: number; vy: number; sprite: Sprite;
  following: boolean; scared: boolean; turnAt: number; flip: boolean; hidden: boolean;
};

export function start(api: GameApi) {
  const { root, memory } = api;
  const best = (id: LevelId) => memory.get(`best_${id}`);
  const unlocked = (i: number) => i === 0 || best(LEVELS[i - 1].id) >= UNLOCK;

  root.innerHTML = `
    <div class="rr-levels">
      <p class="rr-help">Elegí el nivel. Cada uno se desbloquea rescatando ${UNLOCK} animales en el anterior.</p>
      <ul>${LEVELS.map((l, i) => {
        const open = unlocked(i);
        return `<li><button type="button" class="rr-level${open ? '' : ' is-locked'}" data-level="${i}" ${open ? '' : 'disabled'}>
          <strong>${i + 1} · ${l.name}</strong>
          <span>${open ? l.desc : `🔒 Rescatá ${UNLOCK} en ${LEVELS[i - 1].name}`}</span>
          <em>${open ? `Récord: ${best(l.id)} rescatados` : ''}</em>
        </button></li>`;
      }).join('')}</ul>
    </div>`;

  let stop: () => void = () => {};
  const onPick = (e: Event) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('[data-level]');
    if (!b || b.disabled) return;
    root.removeEventListener('click', onPick);
    stop = play(api, Number(b.dataset.level));
  };
  root.addEventListener('click', onPick);
  (root.querySelector('[data-level]') as HTMLButtonElement | null)?.focus();
  return () => { root.removeEventListener('click', onPick); stop(); };
}

function play(api: GameApi, levelIndex: number) {
  const { root, sfx, setHud, end, memory } = api;
  const level = LEVELS[levelIndex].id;
  root.innerHTML = `
    <div class="rr">
      <canvas class="rr-canvas" width="${W}" height="${H}" tabindex="0" aria-label="Rescue Run, nivel ${LEVELS[levelIndex].name}: mové al personaje con las flechas o tocando la pantalla"></canvas>
      <p class="rr-help">Flechas / WASD o tocá donde querés ir · Hasta ${MAX_FOLLOW} te siguen · Llevalos a la caja</p>
    </div>`;
  const canvas = root.querySelector('canvas') as HTMLCanvasElement;
  const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
  ctx.imageSmoothingEnabled = false;

  const P = spriteSize(PLAYER);
  const B = spriteSize(BOX);
  const box = { x: W - B.w - 8, y: H - B.h - 6 };
  const player = { x: 20, y: 20, flip: false };
  const keys = new Set<string>();
  let target: { x: number; y: number } | null = null;
  let pointerDown = false;
  const animals: Animal[] = [];
  const floats: { x: number; y: number; text: string; until: number }[] = [];
  const saved: Record<Species, number> = { cat: 0, dog: 0, possum: 0, bird: 0 };
  let score = 0;
  let over = false;
  const startAt = performance.now();
  let last = startAt;
  let raf = 0;
  const specialAt = startAt + 8000 + Math.random() * 10000;
  let specialDone = false;
  const drops = Array.from({ length: 60 }, () => ({ x: Math.random() * W, y: Math.random() * H }));

  const rand = (a: number, b: number) => a + Math.random() * (b - a);
  const dist = (ax: number, ay: number, bx: number, by: number) => Math.hypot(ax - bx, ay - by);
  const size = (a: Animal) => spriteSize(a.sprite);
  const freeCats = level === 'yard' ? 4 : 5;

  function spawn(kind: Species) {
    let x = 0, y = 0, tries = 0;
    do {
      x = rand(8, W - 20);
      y = rand(8, H - 16);
      tries += 1;
    } while (tries < 20 && (dist(x, y, player.x, player.y) < 50 || dist(x, y, box.x, box.y) < 40));
    animals.push({
      kind, x, y, vx: 0, vy: 0,
      sprite: kind === 'cat' ? CATS[Math.floor(Math.random() * CATS.length)] : SPRITE[kind],
      following: false, scared: kind === 'cat' && Math.random() < (level === 'room' ? 0.3 : 0.4),
      turnAt: 0, flip: false, hidden: false,
    });
  }
  for (let i = 0; i < freeCats; i++) spawn('cat');
  // Solo en desarrollo: expone el estado para las pruebas automáticas. No llega al build.
  if (import.meta.env.DEV) (window as unknown as { __rescueDebug?: object }).__rescueDebug = { animals, player, keys };
  if (level === 'yard') spawn('dog');

  const hud = () => {
    const left = Math.max(0, Math.ceil(DURATION - (performance.now() - startAt) / 1000));
    const following = animals.filter(a => a.following).length;
    const total = saved.cat + saved.dog + saved.possum + saved.bird;
    setHud(`⏱ ${left}s · 🐾 ${following}/${MAX_FOLLOW} te siguen · ${total} rescatados`);
  };

  function drawFloor() {
    if (level === 'yard') {
      for (let y = 0; y < H; y += 6) for (let x = 0; x < W; x += 6) {
        ctx.fillStyle = (x + y) % 12 ? '#4a7a3a' : '#527f40';
        ctx.fillRect(x, y, 6, 6);
      }
      ctx.fillStyle = '#7a6a50';
      ctx.fillRect(0, H - 28, W, 28);
      ctx.fillStyle = '#6a5a42';
      for (let x = 0; x < W; x += 16) ctx.fillRect(x, H - 28, 1, 28);
      return;
    }
    for (let y = 0; y < H; y += 10) {
      ctx.fillStyle = (y / 10) % 2 ? '#5a3b22' : '#634126';
      ctx.fillRect(0, y, W, 10);
      ctx.fillStyle = '#3e2816';
      ctx.fillRect(0, y + 9, W, 1);
      const offset = (y / 10) % 2 ? 0 : 30;
      for (let x = offset; x < W; x += 60) ctx.fillRect(x, y, 1, 9);
    }
    ctx.fillStyle = '#2c3d5a';
    ctx.fillRect(70, 45, 100, 60);
    ctx.fillStyle = '#3d5478';
    ctx.fillRect(74, 49, 92, 52);
    ctx.fillStyle = '#2c3d5a';
    for (let x = 80; x < 162; x += 8) ctx.fillRect(x, 74, 4, 2);
  }

  function drawWeather(now: number) {
    const cx = player.x + P.w / 2;
    const cy = player.y + P.h / 2;
    if (level === 'night') {
      const g = ctx.createRadialGradient(cx, cy, 18, cx, cy, 52);
      g.addColorStop(0, 'rgba(8,10,30,0)');
      g.addColorStop(1, 'rgba(8,10,30,0.93)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(240,203,116,0.9)';
      ctx.fillRect(box.x + B.w / 2 - 1, box.y - 6, 2, 2);
    }
    if (level === 'rain') {
      ctx.fillStyle = 'rgba(20,30,60,0.25)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(170,200,255,0.55)';
      drops.forEach(d => {
        d.y = (d.y + 3.2) % H;
        d.x = (d.x + 0.8) % W;
        ctx.fillRect(Math.round(d.x), Math.round(d.y), 1, 3);
      });
      if (Math.floor(now / 3500) % 5 === 4) { ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fillRect(0, 0, W, H); }
    }
  }

  function step(now: number) {
    if (over) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    // Jugador
    let dx = 0, dy = 0;
    if (keys.has('ArrowLeft') || keys.has('a')) dx -= 1;
    if (keys.has('ArrowRight') || keys.has('d')) dx += 1;
    if (keys.has('ArrowUp') || keys.has('w')) dy -= 1;
    if (keys.has('ArrowDown') || keys.has('s')) dy += 1;
    if (!dx && !dy && target) {
      const tx = target.x - player.x - P.w / 2;
      const ty = target.y - player.y - P.h / 2;
      const d = Math.hypot(tx, ty);
      if (d > 2) { dx = tx / d; dy = ty / d; } else if (!pointerDown) target = null;
    }
    const moving = Math.hypot(dx, dy) > 0;
    const len = Math.hypot(dx, dy) || 1;
    const speed = level === 'rain' ? 62 : 70;
    player.x = Math.max(2, Math.min(W - P.w - 2, player.x + (dx / len) * speed * dt));
    player.y = Math.max(2, Math.min(H - P.h - 2, player.y + (dy / len) * speed * dt));
    if (dx) player.flip = dx < 0;

    // Encuentro especial: zarigüeya de noche, pájaro en el patio.
    if (!specialDone && (level === 'night' || level === 'yard') && now >= specialAt) {
      spawn(level === 'night' ? 'possum' : 'bird');
      specialDone = true;
      floats.push({ x: 8, y: 12, text: level === 'night' ? '¿Qué fue ese ruido?' : '¡Pío!', until: now + 1400 });
    }

    const followers = animals.filter(a => a.following);
    const calmed = followers.some(a => a.kind === 'dog');
    animals.forEach(a => {
      const S = size(a);
      if (a.following) {
        const idx = followers.indexOf(a);
        const lead = idx === 0 ? { x: player.x, y: player.y + 4 } : followers[idx - 1];
        const d = dist(a.x, a.y, lead.x, lead.y);
        if (d > 11) {
          const sp = a.kind === 'possum' ? 52 : 66;
          a.x += ((lead.x - a.x) / d) * sp * dt;
          a.y += ((lead.y - a.y) / d) * sp * dt;
          a.flip = lead.x < a.x;
        }
        return;
      }
      const near = dist(a.x, a.y, player.x, player.y);
      a.hidden = level === 'rain' && a.kind === 'cat' && near > 30 && Math.floor((now + a.turnAt) / 2600) % 3 !== 0;
      const flees = (a.scared && !calmed && !api.perk && near < 34) || (a.kind === 'bird' && moving && near < 26);
      if (flees) {
        const fx = a.x - player.x, fy = a.y - player.y, fd = Math.hypot(fx, fy) || 1;
        const sp = a.kind === 'bird' ? 90 : 48;
        a.vx = (fx / fd) * sp;
        a.vy = (fy / fd) * sp;
        a.turnAt = now + 400;
      } else if (now > a.turnAt) {
        const ang = rand(0, Math.PI * 2);
        const base = a.kind === 'possum' ? 8 : a.kind === 'dog' ? 26 : a.kind === 'bird' ? 6 : 16;
        const sp = Math.random() < 0.3 ? 0 : rand(base * 0.6, base * 1.4);
        a.vx = Math.cos(ang) * sp;
        a.vy = Math.sin(ang) * sp;
        a.turnAt = now + rand(900, 2400);
      }
      a.x = Math.max(2, Math.min(W - S.w - 2, a.x + a.vx * dt));
      a.y = Math.max(2, Math.min(H - S.h - 2, a.y + a.vy * dt));
      if (a.vx) a.flip = a.vx < 0;
      // Varita con plumas (Mochila): los asustadizos también se dejan llevar aunque llegues corriendo.
      const gentle = !moving || (!a.scared && a.kind !== 'bird') || (a.scared && (calmed || api.perk));
      const canCatch = a.kind === 'bird' ? !moving : gentle || Math.random() < 0.04;
      if (near < 12 && followers.length < MAX_FOLLOW && canCatch) {
        a.following = true;
        a.hidden = false;
        sfx.hit();
        const say = { cat: '¡miau!', dog: '¡guau!', possum: '...', bird: '¡pío!' }[a.kind];
        floats.push({ x: a.x, y: a.y - 4, text: say, until: now + 700 });
      }
    });

    // Entrega en la caja
    const atBox = dist(player.x + P.w / 2, player.y + P.h / 2, box.x + B.w / 2, box.y + B.h / 2) < 20;
    const following = animals.filter(a => a.following);
    if (atBox && following.length) {
      let pts = 0;
      following.forEach(a => { saved[a.kind] += 1; pts += POINTS[a.kind]; animals.splice(animals.indexOf(a), 1); });
      score += pts;
      sfx.win();
      floats.push({ x: box.x - 10, y: box.y - 6, text: `+${pts} a salvo`, until: now + 900 });
      if (following.some(a => a.kind === 'dog')) spawn('dog');
    }
    while (animals.filter(a => a.kind === 'cat' && !a.following).length < freeCats) spawn('cat');

    // Dibujo
    drawFloor();
    drawSprite(ctx, BOX, box.x, box.y, 1);
    ctx.font = '6px monospace';
    if (level !== 'night') { ctx.fillStyle = 'rgba(240,203,116,0.9)'; ctx.fillText('CAJA', box.x + 2, box.y - 2); }
    [...animals].sort((a, b) => a.y - b.y).forEach(a => {
      if (!a.hidden) { drawSprite(ctx, a.sprite, a.x, a.y, 1, a.flip); return; }
      // Escondido de la lluvia: solo asoman los ojitos.
      ctx.fillStyle = 'rgba(240,208,64,0.8)';
      ctx.fillRect(Math.round(a.x + 1), Math.round(a.y + 3), 2, 1);
      ctx.fillRect(Math.round(a.x + 7), Math.round(a.y + 3), 2, 1);
    });
    drawSprite(ctx, PLAYER, player.x, player.y, 1, player.flip);
    drawWeather(now);
    for (let i = floats.length - 1; i >= 0; i--) {
      const f = floats[i];
      if (now > f.until) { floats.splice(i, 1); continue; }
      ctx.fillStyle = '#fff3c8';
      ctx.fillText(f.text, f.x, f.y - (1 - (f.until - now) / 900) * 8);
    }

    hud();
    if ((now - startAt) / 1000 >= DURATION) {
      over = true;
      const total = saved.cat + saved.dog + saved.possum + saved.bird;
      const prevBest = memory.get(`best_${level}`);
      if (total > prevBest) memory.set(`best_${level}`, total);
      const parts = [`${saved.cat} gatos`];
      if (saved.dog) parts.push(`${saved.dog} perro${saved.dog > 1 ? 's' : ''}`);
      if (saved.possum) parts.push(`${saved.possum} zarigüeya${saved.possum > 1 ? 's' : ''}`);
      if (saved.bird) parts.push(`${saved.bird} pájaro${saved.bird > 1 ? 's' : ''}`);
      const next = LEVELS[levelIndex + 1];
      const unlockedNow = next && total >= UNLOCK && prevBest < UNLOCK;
      end({
        score,
        summary: `Nivel ${LEVELS[levelIndex].name}: ${parts.join(' · ')} a salvo${unlockedNow ? ` · ¡Nivel ${next.name} desbloqueado!` : ''}`,
        stats: { rescued: total, cats: saved.cat, dogs: saved.dog, possums: saved.possum, birds: saved.bird, level: levelIndex + 1 },
      });
      return;
    }
    raf = requestAnimationFrame(step);
  }

  const toLogical = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };
  const onDown = (e: PointerEvent) => { pointerDown = true; target = toLogical(e); canvas.setPointerCapture(e.pointerId); };
  const onMove = (e: PointerEvent) => { if (pointerDown) target = toLogical(e); };
  const onUp = () => { pointerDown = false; };
  const onKeyDown = (e: KeyboardEvent) => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'w', 'a', 's', 'd'].includes(k)) {
      e.preventDefault();
      keys.add(k);
      target = null;
    }
  };
  const onKeyUp = (e: KeyboardEvent) => keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key);

  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);
  document.addEventListener('keydown', onKeyDown);
  document.addEventListener('keyup', onKeyUp);
  canvas.focus();
  hud();
  raf = requestAnimationFrame(step);

  return () => {
    over = true;
    cancelAnimationFrame(raf);
    document.removeEventListener('keydown', onKeyDown);
    document.removeEventListener('keyup', onKeyUp);
  };
}
