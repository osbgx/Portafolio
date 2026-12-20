import { spriteURL, type Sprite } from '../pixel';
import type { GameApi } from '../types';

/**
 * Boss Battle: combate por turnos contra los bosses reales del Boss Log.
 * Las acciones salen de la hoja de personaje (Debuggear, Refactor, Paciencia, Rubber Duck)
 * y del inventario (Café, Fragmento de Tranquilidad). Cada boss tiene una debilidad:
 * el Rubber Duck la revela. Ganar desbloquea la historia del boss.
 * Teclas 1–6 para las acciones.
 */
type Move = 'debug' | 'refactor' | 'patience';
const RANK_HP: Record<string, number> = { B: 28, A: 36, S: 44, 'S+': 50, 'S++': 56 };
const RANK_DMG: Record<string, [number, number]> = { B: [3, 5], A: [4, 6], S: [5, 7], 'S+': [5, 8], 'S++': [6, 8] };
const MOVE_NAME: Record<Move, string> = { debug: 'Debuggear', refactor: 'Refactor', patience: 'Paciencia' };
// Debilidad por dominio del boss.
const WEAK: Record<string, Move> = {
  'Version Control': 'patience', Frontend: 'debug', 'Backend / Logic': 'debug', 'Data / Reporting': 'patience',
  'Full Stack': 'debug', Learning: 'refactor', 'Pixel Art': 'patience', Design: 'refactor', Life: 'patience', Productivity: 'refactor',
};
const ATTACKS: Record<string, string[]> = {
  'Version Control': ['lanza un conflicto en 14 archivos', 'reescribe la historia con un force push'],
  Frontend: ['cambia el border-radius cuando no mirás', 'rompe el layout solo en un navegador'],
  'Backend / Logic': ['ejecuta dos procesos al mismo tiempo', 'falla una vez de cada diez'],
  'Data / Reporting': ['pide "el reporte de siempre, pero distinto"', 'cambia el requerimiento a último momento'],
  'Full Stack': ['te encierra en un pasillo de logs', 'esconde el error en otra capa'],
  Learning: ['abre veinte pestañas de tutoriales', 'recomienda un framework nuevo'],
  'Pixel Art': ['mueve un píxel y arruina todo', 'te hace redibujar el sprite'],
  Design: ['cambia toda la paleta', 'pone dos colores que no combinan'],
  Life: ['drena tu batería social', 'te mantiene despierto hasta las 4'],
  Productivity: ['convierte una tarea en un monstruo', 'te tienta con "cinco minutos más"'],
};
const DOMAIN_COLOR: Record<string, string> = {
  'Version Control': '#e8893a', Frontend: '#6ab0f0', 'Backend / Logic': '#a070e0', 'Data / Reporting': '#f0cb74',
  'Full Stack': '#e86a6a', Learning: '#8ecf84', 'Pixel Art': '#f08ab0', Design: '#d070d0', Life: '#7a8ad8', Productivity: '#c8955a',
};
const bossSprite = (color: string): Sprite => ({
  rows: [
    '....HH....HH....',
    '...HHH....HHH...',
    '...BBBBBBBBBB...',
    '..BBBBBBBBBBBB..',
    '.BBwwBBBBBBwwBB.',
    '.BBwkBBBBBBwkBB.',
    'BBBBBBBBBBBBBBBB',
    'BBBBttttttttBBBB',
    'BBBBtBBtBBtBBBBB',
    '.BBBBBBBBBBBBBB.',
    '.BBBBBBBBBBBBBB.',
    '..BBB..BB..BBB..',
    '..BB...BB...BB..',
  ],
  pal: { B: color, H: '#efe6d2', w: '#ffffff', k: '#1e1410', t: '#efe6d2' },
});
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));
const rnd = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1));

export function start(api: GameApi) {
  const { root, data, bossesSeen } = api;
  const beaten = new Set(bossesSeen());
  root.innerHTML = `
    <div class="bb-pick">
      <p class="rr-help">Elegí a quién enfrentar. Derrotados: ${beaten.size}/${data.bosses.length}. Cada victoria desbloquea su historia en el Diario.</p>
      <ul>${data.bosses.map((b, i) => `<li><button type="button" class="bb-boss${beaten.has(i) ? ' is-beaten' : ''}" data-boss="${i}">
        <img src="${spriteURL(bossSprite(DOMAIN_COLOR[b.domain] ?? '#e86a6a'), 3)}" alt="" width="48" height="39" />
        <span><strong>${esc(b.name)}</strong><em>Rango ${esc(b.rank)} · ${esc(b.domain)}${beaten.has(i) ? ' · ✓' : ''}</em></span>
      </button></li>`).join('')}</ul>
    </div>`;
  let stop = () => {};
  const onPick = (e: Event) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-boss]');
    if (!b) return;
    root.removeEventListener('click', onPick);
    stop = fight(api, Number(b.dataset.boss));
  };
  root.addEventListener('click', onPick);
  return () => { root.removeEventListener('click', onPick); stop(); };
}

function fight(api: GameApi, index: number) {
  const { root, data, sfx, setHud, end } = api;
  const boss = data.bosses[index];
  const maxBoss = RANK_HP[boss.rank] ?? 40;
  const [dmin, dmax] = RANK_DMG[boss.rank] ?? [4, 6];
  const weak = WEAK[boss.domain] ?? 'debug';
  const still = /STILL/i.test(boss.status);
  const ally = /ALLIED/i.test(boss.status);
  let bossHp = maxBoss;
  const MAX_HP = 23, MAX_MP = 23;
  // Botiquín (Mochila): se empieza con 5 HP más.
  let hp = api.perk ? 23 : 18, mp = 14;
  let coffee = 2, calm = 1;
  let revealed = false;
  let guard = false;
  let turns = 0;
  let over = false;
  let busy = false;
  const timers: number[] = [];

  root.innerHTML = `
    <div class="bb">
      <div class="bb-arena">
        <div class="bb-enemy">
          <p class="bb-name">${esc(boss.name)} <small>Rango ${esc(boss.rank)}</small></p>
          <div class="bb-bar" aria-hidden="true"><span class="bb-boss-hp"></span></div>
          <img class="bb-sprite" src="${spriteURL(bossSprite(DOMAIN_COLOR[boss.domain] ?? '#e86a6a'), 8)}" alt="" width="128" height="104" />
        </div>
        <div class="bb-me">
          <p class="bb-name">Osmar</p>
          <p class="bb-stat">HP <span class="bb-hp"></span></p><div class="bb-bar is-hp" aria-hidden="true"><span class="bb-hp-bar"></span></div>
          <p class="bb-stat">MP <span class="bb-mp"></span></p><div class="bb-bar is-mp" aria-hidden="true"><span class="bb-mp-bar"></span></div>
        </div>
      </div>
      <p class="bb-log" aria-live="polite">¡${esc(boss.name)} aparece! ${esc(boss.desc.split('.')[0])}.</p>
      <div class="bb-actions" role="group" aria-label="Acciones">
        <button type="button" data-act="debug">1 · Debuggear</button>
        <button type="button" data-act="refactor">2 · Refactor <small>4 MP</small></button>
        <button type="button" data-act="patience">3 · Paciencia <small>3 MP</small></button>
        <button type="button" data-act="duck">4 · Rubber Duck <small>2 MP</small></button>
        <button type="button" data-act="coffee">5 · Café <small class="bb-coffee"></small></button>
        <button type="button" data-act="calm">6 · Fragmento de Tranquilidad <small class="bb-calm"></small></button>
      </div>
    </div>`;
  const $ = (s: string) => root.querySelector(s) as HTMLElement;
  const log = $('.bb-log');
  const sprite = $('.bb-sprite');

  function render() {
    $('.bb-boss-hp').style.width = `${(bossHp / maxBoss) * 100}%`;
    $('.bb-hp').textContent = `${hp}/${MAX_HP}`;
    $('.bb-mp').textContent = `${mp}/${MAX_MP}`;
    $('.bb-hp-bar').style.width = `${(hp / MAX_HP) * 100}%`;
    $('.bb-mp-bar').style.width = `${(mp / MAX_MP) * 100}%`;
    $('.bb-coffee').textContent = `x${coffee}`;
    $('.bb-calm').textContent = `x${calm}`;
    const cost: Record<string, number> = { refactor: 4, patience: 3, duck: 2 };
    root.querySelectorAll<HTMLButtonElement>('[data-act]').forEach(b => {
      const a = b.dataset.act as string;
      b.disabled = busy || over || (cost[a] ?? 0) > mp || (a === 'coffee' && !coffee) || (a === 'calm' && !calm);
    });
    setHud(`⚔ Turno ${turns + 1} · ${boss.name.replace('The ', '')} ${bossHp}/${maxBoss}`);
  }
  const say = (text: string) => { log.textContent = text; };
  const later = (fn: () => void, ms: number) => { timers.push(window.setTimeout(fn, ms)); };
  const shake = (el: HTMLElement) => { el.classList.remove('is-hit'); void el.offsetWidth; el.classList.add('is-hit'); };

  function attack(move: Move) {
    const base: Record<Move, [number, number]> = { debug: [5, 8], refactor: [9, 12], patience: [3, 5] };
    let dmg = rnd(...base[move]);
    let extra = '';
    if (move === weak) {
      dmg = Math.round(dmg * (revealed ? 2 : 1.5));
      extra = revealed ? ' ¡Golpe a su debilidad!' : ' ¡Es muy efectivo!';
    }
    bossHp = Math.max(0, bossHp - dmg);
    shake(sprite);
    sfx.hit();
    return `${MOVE_NAME[move]}: ${dmg} de daño.${extra}`;
  }

  function act(a: string) {
    if (busy || over) return;
    let text = '';
    guard = false;
    if (a === 'debug') text = attack('debug');
    else if (a === 'refactor') { mp -= 4; text = attack('refactor'); }
    else if (a === 'patience') { mp -= 3; const heal = rnd(4, 6); hp = Math.min(MAX_HP, hp + heal); guard = true; text = `${attack('patience')} Respirás: +${heal} HP y te cubrís.`; }
    else if (a === 'duck') { mp -= 2; revealed = true; text = `Le explicás el problema al patito… ¡Su debilidad es ${MOVE_NAME[weak]}!`; sfx.win(); }
    else if (a === 'coffee') { coffee -= 1; mp = Math.min(MAX_MP, mp + 8); text = 'Café: +8 MP. El horario de sueño lo va a sentir.'; }
    else if (a === 'calm') { calm -= 1; hp = Math.min(MAX_HP, hp + 10); text = 'Fragmento de Tranquilidad: +10 HP. No todo tiene que resolverse hoy.'; }
    else return;
    turns += 1;
    busy = true;
    say(text);
    render();

    // ¿Terminó?
    if (ally && bossHp <= maxBoss * 0.5) return later(() => finish('ally'), 900);
    if (still && bossHp <= maxBoss * 0.25) return later(() => finish('still'), 900);
    if (bossHp <= 0) return later(() => finish('win'), 900);

    later(() => {
      const lines = ATTACKS[boss.domain] ?? ['ataca'];
      let dmg = rnd(dmin, dmax);
      if (guard) dmg = Math.ceil(dmg / 2);
      hp = Math.max(0, hp - dmg);
      shake($('.bb-me'));
      sfx.miss();
      say(`${boss.name} ${lines[Math.floor(Math.random() * lines.length)]} (−${dmg} HP).`);
      if (hp <= 0) return later(() => finish('lose'), 900);
      busy = false;
      render();
      (root.querySelector('[data-act]:not(:disabled)') as HTMLButtonElement | null)?.focus();
    }, 900);
  }

  function finish(kind: 'win' | 'lose' | 'still' | 'ally') {
    over = true;
    const won = kind !== 'lose';
    const score = won ? 100 + hp * 5 + (maxBoss - 20) * 2 - turns : turns * 3;
    const summary = {
      win: `¡${boss.name} derrotado en ${turns} turnos! Te quedaron ${hp} HP.`,
      still: `${boss.name} se retira… pero va a volver esta noche. Sigue en pie, como en la vida real.`,
      ally: `${boss.name} deja de pelear y se une a tu party. Algunos bosses son aliados.`,
      lose: `${boss.name} te ganó esta vez. Tomá un café y volvé a intentar.`,
    }[kind];
    if (won) sfx.win();
    end({ score: Math.max(0, score), summary, stats: { won: won ? 1 : 0, boss: index, turns } });
  }

  const onClick = (e: Event) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('[data-act]');
    if (b && !b.disabled) act(b.dataset.act as string);
  };
  const order = ['debug', 'refactor', 'patience', 'duck', 'coffee', 'calm'];
  const onKey = (e: KeyboardEvent) => {
    const i = Number(e.key) - 1;
    if (i >= 0 && i < order.length) {
      e.preventDefault();
      const b = root.querySelector<HTMLButtonElement>(`[data-act="${order[i]}"]`);
      if (b && !b.disabled) act(order[i]);
    }
  };
  root.addEventListener('click', onClick);
  document.addEventListener('keydown', onKey);
  render();
  (root.querySelector('[data-act]') as HTMLButtonElement).focus();

  return () => {
    over = true;
    timers.forEach(t => window.clearTimeout(t));
    root.removeEventListener('click', onClick);
    document.removeEventListener('keydown', onKey);
  };
}
