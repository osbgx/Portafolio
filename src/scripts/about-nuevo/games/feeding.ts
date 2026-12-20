import { CATS, FOOD_DRY, FOOD_MED, FOOD_WET, spriteURL } from '../pixel';
import type { GameApi } from '../types';

/**
 * Hora de comer: los gatos llegan a los 4 platos y cada uno pide una comida
 * (seca, húmeda o la que lleva la medicación). Elegís la comida y tocás al gato
 * antes de que se le acabe la paciencia. 45 segundos.
 * Teclado: 1 2 3 eligen la comida, Q W E R sirven en cada plato.
 */
const DURATION = 45;
const SLOTS = 4;
const SLOT_KEYS = ['q', 'w', 'e', 'r'];
const FOODS = [
  { id: 'dry', name: 'Seca', sprite: FOOD_DRY },
  { id: 'wet', name: 'Húmeda', sprite: FOOD_WET },
  { id: 'med', name: 'Con medicación', sprite: FOOD_MED },
] as const;

type Slot = { cat: number; want: number; patience: number; max: number; leaving: number } | null;

export function start(api: GameApi) {
  const { root, sfx, setHud, end, reduceMotion } = api;
  const foodImgs = FOODS.map(f => spriteURL(f.sprite, 4));
  const catImgs = CATS.map(c => spriteURL(c, 5));

  root.innerHTML = `
    <div class="fd">
      <div class="fd-slots">${Array.from({ length: SLOTS }, (_, i) => `
        <button type="button" class="fd-slot" data-slot="${i}" aria-label="Plato ${i + 1}: vacío">
          <span class="fd-want" aria-hidden="true"></span>
          <img class="fd-cat" alt="" width="50" height="40" />
          <span class="fd-patience" aria-hidden="true"><span></span></span>
          <span class="fd-bowl" aria-hidden="true"></span>
          <span class="fd-key" aria-hidden="true">${SLOT_KEYS[i].toUpperCase()}</span>
        </button>`).join('')}
      </div>
      <div class="fd-foods" role="group" aria-label="Comida para servir">${FOODS.map((f, i) => `
        <button type="button" class="fd-food" data-food="${i}" aria-pressed="${i === 0}">
          <img src="${foodImgs[i]}" alt="" width="40" height="20" /><span>${i + 1} · ${f.name}</span>
        </button>`).join('')}
      </div>
      <p class="rr-help">Elegí la comida (1 2 3) y servila al gato que la pide (Q W E R o tocándolo). La medicación es para los que la necesitan.</p>
    </div>`;

  const slotEls = [...root.querySelectorAll<HTMLButtonElement>('.fd-slot')];
  const foodEls = [...root.querySelectorAll<HTMLButtonElement>('.fd-food')];
  const slots: Slot[] = Array(SLOTS).fill(null);
  let food = 0;
  let fed = 0;
  let medicated = 0;
  let wrong = 0;
  let leftHungry = 0;
  let score = 0;
  let over = false;
  const startAt = performance.now();
  let last = startAt;
  let nextSpawn = startAt + 300;
  let raf = 0;

  const elapsed = () => (performance.now() - startAt) / 1000;

  function selectFood(i: number) {
    food = i;
    foodEls.forEach((el, j) => el.setAttribute('aria-pressed', String(j === i)));
    sfx.hit();
  }

  function pop(slot: number, text: string, good: boolean) {
    const el = document.createElement('span');
    el.className = `bh-pop ${good ? 'is-good' : 'is-bad'}`;
    el.textContent = text;
    slotEls[slot].appendChild(el);
    window.setTimeout(() => el.remove(), 700);
  }

  function renderSlot(i: number) {
    const s = slots[i];
    const el = slotEls[i];
    const img = el.querySelector('img') as HTMLImageElement;
    const want = el.querySelector('.fd-want') as HTMLElement;
    const bar = el.querySelector('.fd-patience span') as HTMLElement;
    el.classList.toggle('has-cat', !!s);
    el.classList.toggle('is-leaving', !!s?.leaving);
    if (!s) {
      img.removeAttribute('src');
      want.innerHTML = '';
      el.setAttribute('aria-label', `Plato ${i + 1}: vacío`);
      return;
    }
    if (img.dataset.cat !== String(s.cat) || !img.src) { img.src = catImgs[s.cat]; img.dataset.cat = String(s.cat); }
    want.innerHTML = s.leaving ? '' : `<img src="${foodImgs[s.want]}" alt="" width="30" height="15" />`;
    const pct = Math.max(0, s.patience / s.max);
    bar.style.width = `${pct * 100}%`;
    bar.classList.toggle('is-low', pct < 0.3);
    el.setAttribute('aria-label', `Plato ${i + 1}: gato que quiere comida ${FOODS[s.want].name.toLowerCase()}`);
  }

  function spawn() {
    const free = slots.map((s, i) => (s ? -1 : i)).filter(i => i >= 0);
    if (!free.length) return;
    const i = free[Math.floor(Math.random() * free.length)];
    const t = elapsed();
    // Bolsa de premios (Mochila): 20% más de paciencia.
    const max = Math.max(3.2, 6.5 - t * 0.07) * (api.perk ? 1.2 : 1);
    const r = Math.random();
    slots[i] = { cat: Math.floor(Math.random() * CATS.length), want: r < 0.16 ? 2 : r < 0.58 ? 0 : 1, patience: max, max, leaving: 0 };
    renderSlot(i);
  }

  function serve(i: number) {
    const s = slots[i];
    if (over || !s || s.leaving) return;
    if (s.want === food) {
      fed += 1;
      const quick = s.patience / s.max > 0.6 ? 5 : 0;
      const pts = (food === 2 ? 20 : 10) + quick;
      if (food === 2) medicated += 1;
      score += pts;
      pop(i, food === 2 ? `+${pts} ¡medicación tomada!` : `+${pts} ñam`, true);
      sfx.win();
    } else {
      wrong += 1;
      score = Math.max(0, score - 5);
      pop(i, food === 2 ? '−5 ¡no la necesitaba!' : '−5 eso no', false);
      sfx.miss();
    }
    s.leaving = performance.now() + (reduceMotion ? 0 : 350);
    renderSlot(i);
  }

  const hud = () => {
    const left = Math.max(0, Math.ceil(DURATION - elapsed()));
    setHud(`⏱ ${left}s · 🍽 ${fed} alimentados · ${score} pts`);
  };

  function step(now: number) {
    if (over) return;
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    slots.forEach((s, i) => {
      if (!s) return;
      if (s.leaving) {
        if (now >= s.leaving) { slots[i] = null; renderSlot(i); }
        return;
      }
      s.patience -= dt;
      if (s.patience <= 0) {
        leftHungry += 1;
        pop(i, 'se fue con hambre', false);
        sfx.miss();
        s.leaving = now + (reduceMotion ? 0 : 350);
      }
      renderSlot(i);
    });
    if (now >= nextSpawn) {
      spawn();
      nextSpawn = now + Math.max(550, 1500 - elapsed() * 18) * (0.7 + Math.random() * 0.6);
    }
    hud();
    if (elapsed() >= DURATION) {
      over = true;
      end({
        score,
        summary: `${fed} gatos alimentados · ${medicated} medicados · ${leftHungry} se fueron con hambre`,
        stats: { fed, medicated, wrong, leftHungry },
      });
      return;
    }
    raf = requestAnimationFrame(step);
  }

  const onClick = (e: Event) => {
    const t = e.target as Element;
    const f = t.closest<HTMLElement>('[data-food]');
    if (f) return selectFood(Number(f.dataset.food));
    const s = t.closest<HTMLElement>('[data-slot]');
    if (s) serve(Number(s.dataset.slot));
  };
  const onKey = (e: KeyboardEvent) => {
    const k = e.key.toLowerCase();
    if (['1', '2', '3'].includes(k)) { e.preventDefault(); selectFood(Number(k) - 1); return; }
    const i = SLOT_KEYS.indexOf(k);
    if (i >= 0) { e.preventDefault(); serve(i); }
  };
  root.addEventListener('click', onClick);
  document.addEventListener('keydown', onKey);
  hud();
  raf = requestAnimationFrame(step);

  return () => {
    over = true;
    cancelAnimationFrame(raf);
    root.removeEventListener('click', onClick);
    document.removeEventListener('keydown', onKey);
  };
}
