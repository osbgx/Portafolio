import { ICON_CROWN, ICON_DINO, ICON_MASK, ICON_PILLS, ICON_RING, ICON_SABER, ICON_SKULL, ICON_SWORD, spriteURL, type Sprite } from '../pixel';
import type { GameApi } from '../types';

/**
 * Memotest de referencias: 8 pares con obras que me gustan. Cada par encontrado muestra
 * la frase y lo que significa para mí (sale del Dev Lore).
 */
const ICONS: Record<string, Sprite> = {
  zelda: ICON_SWORD,
  starwars: ICON_SABER,
  lotr: ICON_RING,
  got: ICON_CROWN,
  matrix: ICON_PILLS,
  persona: ICON_MASK,
  castlevania: ICON_SKULL,
  jurassic: ICON_DINO,
};

const escapeHtml = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));

export function start(api: GameApi) {
  const { root, sfx, setHud, end, data, reduceMotion } = api;
  const pairs = data.memo.filter(p => ICONS[p.id]);
  const deck = [...pairs, ...pairs].map((p, i) => ({ ...p, key: i })).sort(() => Math.random() - 0.5);

  root.innerHTML = `
    <div class="mt">
      <div class="mt-reveal" aria-live="polite"><p class="mt-reveal-empty">Encontrá un par para ver qué significa para mí.</p></div>
      <div class="mt-grid" role="group" aria-label="Cartas del memotest">
        ${deck.map((c, i) => `
          <button type="button" class="mt-card" data-i="${i}" aria-label="Carta ${i + 1}, boca abajo">
            <span class="mt-face mt-back" aria-hidden="true">?</span>
            <span class="mt-face mt-front" aria-hidden="true"><img src="${spriteURL(ICONS[c.id], 4)}" alt="" width="48" height="48" /><small>${escapeHtml(c.source)}</small></span>
          </button>`).join('')}
      </div>
    </div>`;

  const cards = [...root.querySelectorAll<HTMLButtonElement>('.mt-card')];
  const reveal = root.querySelector('.mt-reveal') as HTMLElement;
  let first: number | null = null;
  let lock = false;
  let moves = 0;
  let matched = 0;
  let startAt = 0;
  let over = false;
  let hudTimer = 0;

  const seconds = () => (startAt ? Math.floor((performance.now() - startAt) / 1000) : 0);
  const hud = () => setHud(`🃏 ${matched}/${pairs.length} pares · ${moves} movimientos · ⏱ ${seconds()}s`);

  function show(i: number, open: boolean) {
    cards[i].classList.toggle('is-open', open);
    cards[i].setAttribute('aria-label', open ? `Carta ${i + 1}: ${deck[i].source}` : `Carta ${i + 1}, boca abajo`);
  }

  function flip(i: number) {
    if (lock || over || cards[i].classList.contains('is-open')) return;
    if (!startAt) {
      startAt = performance.now();
      hudTimer = window.setInterval(hud, 1000);
    }
    show(i, true);
    sfx.hit();
    if (first === null) { first = i; return; }
    moves += 1;
    const a = first;
    first = null;
    if (deck[a].id === deck[i].id) {
      matched += 1;
      cards[a].classList.add('is-matched');
      cards[i].classList.add('is-matched');
      cards[a].disabled = true;
      cards[i].disabled = true;
      sfx.win();
      const p = deck[i];
      reveal.innerHTML = `<p class="mt-reveal-source">${escapeHtml(p.source)}</p><blockquote>“${escapeHtml(p.quote)}”</blockquote><p>${escapeHtml(p.description)}</p>`;
      if (matched === pairs.length) {
        over = true;
        window.clearInterval(hudTimer);
        const secs = seconds();
        const score = Math.max(20, 180 - Math.max(0, moves - pairs.length) * 8 - Math.floor(secs / 3));
        window.setTimeout(() => end({ score, summary: `${moves} movimientos · ${secs} segundos`, stats: { moves, seconds: secs } }), reduceMotion ? 300 : 1100);
      }
    } else {
      lock = true;
      window.setTimeout(() => { show(a, false); show(i, false); lock = false; sfx.miss(); }, reduceMotion ? 600 : 850);
    }
    hud();
  }

  const onClick = (e: Event) => {
    const btn = (e.target as Element).closest<HTMLButtonElement>('.mt-card');
    if (btn) flip(Number(btn.dataset.i));
  };
  root.addEventListener('click', onClick);
  hud();
  cards[0]?.focus();
  // Marcapáginas (Mochila): todas las cartas a la vista durante un segundo.
  let peekTimer = 0;
  if (api.perk) {
    lock = true;
    cards.forEach((_, i) => show(i, true));
    peekTimer = window.setTimeout(() => { cards.forEach((_, i) => show(i, false)); lock = false; }, reduceMotion ? 1400 : 1600);
  }

  return () => {
    over = true;
    window.clearInterval(hudTimer);
    window.clearTimeout(peekTimer);
    root.removeEventListener('click', onClick);
  };
}
