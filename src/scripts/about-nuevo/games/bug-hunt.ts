import { BUG_A, BUG_B, FEATURE, spriteURL } from '../pixel';
import type { GameApi } from '../types';

/**
 * Bug Hunt: aparecen bugs entre las líneas de código; hay que aplastarlos antes de que lleguen
 * a producción. Los "features" dorados no se tocan. 30 segundos y 3 vidas.
 * Teclado: 1–9 (de izquierda a derecha, de arriba hacia abajo).
 */
const BASE_DURATION = 30;
const LIVES = 3;

const CODE = [
  'const data = await fetch(api);',
  'if (!user) return null;',
  'SELECT * FROM ventas WHERE 1=1;',
  'git commit -m "fix final (v3)"',
  'try { deploy(); } catch {}',
  'console.log("acá llega?");',
  'items.map(i => i.id ?? 0);',
  '// TODO: no tocar, funciona',
  'docker compose up --build',
];

type Cell = { kind: 'bug' | 'feature' | null; until: number; el: HTMLButtonElement; img: HTMLImageElement };

/* Distribución de teclado numérico: 7 8 9 arriba, 1 2 3 abajo. */
const keyOf = (i: number) => (2 - Math.floor(i / 3)) * 3 + (i % 3) + 1;
const cellOf = (k: number) => (2 - Math.floor((k - 1) / 3)) * 3 + ((k - 1) % 3);

export function start(api: GameApi) {
  const { root, sfx, setHud, end, reduceMotion } = api;
  // Café doble (Mochila): 5 segundos más.
  const DURATION = BASE_DURATION + (api.perk ? 5 : 0);
  const bugA = spriteURL(BUG_A, 6);
  const bugB = spriteURL(BUG_B, 6);
  const feat = spriteURL(FEATURE, 6);

  root.innerHTML = `
    <div class="bh">
      <div class="bh-code" aria-hidden="true">${CODE.map((l, i) => `<span><em>${String(i + 1).padStart(2, '0')}</em>${l}</span>`).join('')}</div>
      <div class="bh-grid" role="group" aria-label="Tablero de Bug Hunt">
        ${Array.from({ length: 9 }, (_, i) => `
          <button type="button" class="bh-cell" data-cell="${i}" aria-label="Casilla ${keyOf(i)}: vacía">
            <span class="bh-key" aria-hidden="true">${keyOf(i)}</span>
            <img alt="" width="54" height="48" hidden />
          </button>`).join('')}
      </div>
    </div>`;

  const cells: Cell[] = [...root.querySelectorAll<HTMLButtonElement>('.bh-cell')].map(el => ({
    kind: null, until: 0, el, img: el.querySelector('img') as HTMLImageElement,
  }));

  let score = 0;
  let lives = LIVES;
  let squashed = 0;
  let escaped = 0;
  let featuresHit = 0;
  let combo = 0;
  let frame = 0;
  const startAt = performance.now();
  let nextSpawn = startAt + 500;
  let over = false;

  const hud = () => {
    const left = Math.max(0, Math.ceil(DURATION - (performance.now() - startAt) / 1000));
    setHud(`⏱ ${left}s · ${'♥'.repeat(lives)}${'♡'.repeat(LIVES - lives)} · ${score} pts`);
  };

  function setCell(cell: Cell, kind: Cell['kind'], until = 0) {
    cell.kind = kind;
    cell.until = until;
    cell.img.hidden = !kind;
    cell.img.src = kind === 'bug' ? bugA : kind === 'feature' ? feat : '';
    cell.el.classList.toggle('is-bug', kind === 'bug');
    cell.el.classList.toggle('is-feature', kind === 'feature');
    const n = keyOf(Number(cell.el.dataset.cell));
    cell.el.setAttribute('aria-label', `Casilla ${n}: ${kind === 'bug' ? 'bug' : kind === 'feature' ? 'feature, no tocar' : 'vacía'}`);
  }

  function flash(cell: Cell, text: string, cls: string) {
    const tag = document.createElement('span');
    tag.className = `bh-pop ${cls}`;
    tag.textContent = text;
    cell.el.appendChild(tag);
    window.setTimeout(() => tag.remove(), reduceMotion ? 500 : 700);
  }

  function hit(index: number) {
    const cell = cells[index];
    if (!cell || over) return;
    if (cell.kind === 'bug') {
      combo += 1;
      const pts = combo >= 3 ? 15 : 10;
      score += pts;
      squashed += 1;
      sfx.hit();
      flash(cell, combo >= 3 ? `+${pts} COMBO` : `+${pts}`, 'is-good');
      setCell(cell, null);
    } else if (cell.kind === 'feature') {
      combo = 0;
      score = Math.max(0, score - 15);
      featuresHit += 1;
      sfx.miss();
      flash(cell, '¡Era un feature! −15', 'is-bad');
      setCell(cell, null);
    }
    hud();
  }

  function finish() {
    if (over) return;
    over = true;
    window.clearInterval(timer);
    end({
      score,
      summary: `${squashed} bugs aplastados · ${escaped} llegaron a producción · ${featuresHit} features rotos`,
      stats: { squashed, escaped },
    });
  }

  const timer = window.setInterval(() => {
    const now = performance.now();
    const elapsed = (now - startAt) / 1000;
    frame += 1;
    cells.forEach(cell => {
      if (cell.kind === 'bug' && frame % 3 === 0) cell.img.src = cell.img.src === bugA ? bugB : bugA;
      if (cell.kind && now > cell.until) {
        if (cell.kind === 'bug') {
          lives -= 1;
          escaped += 1;
          combo = 0;
          sfx.miss();
          flash(cell, 'PROD!', 'is-bad');
        }
        setCell(cell, null);
      }
    });
    if (now >= nextSpawn) {
      const free = cells.filter(c => !c.kind);
      if (free.length) {
        const cell = free[Math.floor(Math.random() * free.length)];
        const progress = Math.min(1, elapsed / DURATION);
        const life = 1250 - progress * 550;
        setCell(cell, Math.random() < 0.22 ? 'feature' : 'bug', now + life);
      }
      nextSpawn = now + 850 - Math.min(1, elapsed / DURATION) * 430;
    }
    hud();
    if (lives <= 0 || elapsed >= DURATION) finish();
  }, 100);

  const onClick = (e: Event) => {
    const btn = (e.target as Element).closest<HTMLButtonElement>('.bh-cell');
    if (btn) hit(Number(btn.dataset.cell));
  };
  const onKey = (e: KeyboardEvent) => {
    if (/^[1-9]$/.test(e.key)) {
      e.preventDefault();
      hit(cellOf(Number(e.key)));
    }
  };
  root.addEventListener('pointerdown', onClick);
  root.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') onClick(e); });
  document.addEventListener('keydown', onKey);
  hud();
  cells[4].el.focus();

  return () => {
    over = true;
    window.clearInterval(timer);
    root.removeEventListener('pointerdown', onClick);
    document.removeEventListener('keydown', onKey);
  };
}
