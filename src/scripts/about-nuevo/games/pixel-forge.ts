import { CAT_BLACK, HEART, ICON_CUP, ICON_NOTE, ICON_SKULL, drawSprite, spriteURL, type Sprite } from '../pixel';
import type { GameApi } from '../types';

/**
 * Pixel Forge: mirá un sprite unos segundos y pintalo de memoria en la grilla.
 * 3 rondas de dificultad creciente. Al final podés guardar o compartir tu obra
 * (PNG generado en el navegador; en celular usa el menú nativo de compartir).
 * Mouse/dedo: tocá o arrastrá para pintar. Teclado: flechas + Espacio, números para el color.
 */
const ROUNDS: { sprite: Sprite; name: string; secs: number }[] = [
  { sprite: HEART, name: 'Corazón', secs: 4 },
  { sprite: ICON_NOTE, name: 'Nota musical', secs: 4 },
  { sprite: [ICON_SKULL, ICON_CUP, CAT_BLACK][Math.floor(Math.random() * 3)], name: 'Sorpresa', secs: 5 },
];

export function start(api: GameApi) {
  const { root, sfx, setHud, end, reduceMotion, progress } = api;
  let round = 0;
  let accTotal = 0;
  let over = false;
  const results: { target: Sprite; painted: string[][]; acc: number }[] = [];
  const timers: number[] = [];
  let cleanupRound = () => {};

  function preview() {
    const r = ROUNDS[round];
    setHud(`🎨 Ronda ${round + 1}/${ROUNDS.length} · memorizá`);
    root.innerHTML = `
      <div class="pf">
        <p class="pf-title">Memorizá este sprite</p>
        <img class="pf-target" src="${spriteURL(r.sprite, 18)}" alt="Sprite de ${r.name} para memorizar" />
        <div class="pf-timer" aria-hidden="true"><span style="animation-duration:${r.secs}s"></span></div>
        <p class="rr-help">En ${r.secs} segundos desaparece y lo tenés que pintar de memoria.</p>
      </div>`;
    if (reduceMotion) (root.querySelector('.pf-timer span') as HTMLElement).style.animation = 'none';
    timers.push(window.setTimeout(paint, r.secs * 1000));
  }

  function paint() {
    const r = ROUNDS[round];
    const w = r.sprite.rows[0].length, h = r.sprite.rows.length;
    const colors = Object.entries(r.sprite.pal).map(([k, c]) => ({ k, c }));
    const grid: string[][] = Array.from({ length: h }, () => Array(w).fill('.'));
    let color = 0; // índice en colors; colors.length = borrador
    let cursor = 0;
    let drawing = false;
    setHud(`🎨 Ronda ${round + 1}/${ROUNDS.length} · pintá de memoria`);
    root.innerHTML = `
      <div class="pf">
        <div class="pf-palette" role="group" aria-label="Colores">
          ${colors.map((c, i) => `<button type="button" class="pf-color" data-color="${i}" style="--c:${c.c}" aria-pressed="${i === 0}" aria-label="Color ${i + 1}"><span aria-hidden="true">${i + 1}</span></button>`).join('')}
          <button type="button" class="pf-color is-eraser" data-color="${colors.length}" aria-pressed="false" aria-label="Borrador"><span aria-hidden="true">${colors.length + 1}</span></button>
        </div>
        <div class="pf-grid" style="--w:${w}" role="group" aria-label="Lienzo de ${w} por ${h}">
          ${grid.flat().map((_, i) => `<button type="button" class="pf-px${i === 0 ? ' is-cursor' : ''}" data-px="${i}" tabindex="${i === 0 ? 0 : -1}" aria-label="Píxel ${i + 1}"></button>`).join('')}
        </div>
        <div class="an-end-actions"><button type="button" class="an-btn an-btn-primary" data-pf-done>Listo, comparar</button></div>
      </div>`;
    const pxEls = [...root.querySelectorAll<HTMLButtonElement>('.pf-px')];
    const setColor = (i: number) => {
      color = i;
      root.querySelectorAll('.pf-color').forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
    };
    const paintAt = (i: number) => {
      const x = i % w, y = Math.floor(i / w);
      const k = color < colors.length ? colors[color].k : '.';
      if (grid[y][x] === k) return;
      grid[y][x] = k;
      pxEls[i].style.background = k === '.' ? '' : r.sprite.pal[k];
    };
    const moveCursor = (i: number) => {
      pxEls[cursor].classList.remove('is-cursor');
      pxEls[cursor].tabIndex = -1;
      cursor = i;
      pxEls[i].classList.add('is-cursor');
      pxEls[i].tabIndex = 0;
      pxEls[i].focus();
    };
    const gridEl = root.querySelector('.pf-grid') as HTMLElement;
    const pxFromPoint = (e: PointerEvent) => (document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null)?.closest<HTMLElement>('[data-px]');
    const onDown = (e: PointerEvent) => {
      const p = pxFromPoint(e);
      if (!p) return;
      e.preventDefault();
      drawing = true;
      paintAt(Number(p.dataset.px));
      try { gridEl.setPointerCapture(e.pointerId); } catch { /* puntero ya liberado */ }
    };
    const onMove = (e: PointerEvent) => { if (drawing) { const p = pxFromPoint(e); if (p) paintAt(Number(p.dataset.px)); } };
    const onUp = () => { drawing = false; };
    const onClick = (e: Event) => {
      const t = e.target as Element;
      const c = t.closest<HTMLElement>('[data-color]');
      if (c) return setColor(Number(c.dataset.color));
      if (t.closest('[data-pf-done]')) compare(grid);
    };
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      if (n >= 1 && n <= colors.length + 1) { e.preventDefault(); return setColor(n - 1); }
      const active = document.activeElement as HTMLElement | null;
      if (!active?.closest('.pf-grid')) return;
      const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -w, ArrowDown: w };
      if (e.key in moves) {
        const j = cursor + moves[e.key];
        if (j < 0 || j >= w * h || (Math.abs(moves[e.key]) === 1 && Math.floor(j / w) !== Math.floor(cursor / w))) return;
        e.preventDefault();
        moveCursor(j);
      } else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); paintAt(cursor); }
    };
    gridEl.addEventListener('pointerdown', onDown);
    gridEl.addEventListener('pointermove', onMove);
    gridEl.addEventListener('pointerup', onUp);
    gridEl.addEventListener('pointercancel', onUp);
    root.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    cleanupRound = () => {
      root.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
    };
    pxEls[0].focus();
  }

  function compare(grid: string[][]) {
    cleanupRound();
    const r = ROUNDS[round];
    let match = 0, union = 0;
    r.sprite.rows.forEach((row, y) => [...row].forEach((k, x) => {
      const t = r.sprite.pal[k] ? k : '.';
      const p = grid[y][x];
      if (t === '.' && p === '.') return;
      union += 1;
      if (t === p) match += 1;
    }));
    const acc = union ? Math.round((match / union) * 100) : 0;
    accTotal += acc;
    results.push({ target: r.sprite, painted: grid, acc });
    acc >= 70 ? sfx.win() : sfx.miss();
    const mine: Sprite = { rows: grid.map(row => row.join('')), pal: r.sprite.pal };
    root.innerHTML = `
      <div class="pf">
        <div class="pf-compare">
          <figure><img src="${spriteURL(r.sprite, 14)}" alt="Original" /><figcaption>Original</figcaption></figure>
          <figure><img src="${spriteURL(mine, 14)}" alt="Tu versión" /><figcaption>Tu versión</figcaption></figure>
        </div>
        <p class="pf-acc">${acc}% de precisión${acc >= 90 ? ' · ¡Maestro del píxel!' : acc >= 70 ? ' · ¡Muy bien!' : ''}</p>
        <div class="an-end-actions"><button type="button" class="an-btn an-btn-primary" data-pf-next>${round + 1 < ROUNDS.length ? 'Siguiente sprite →' : 'Ver mi obra'}</button></div>
      </div>`;
    (root.querySelector('[data-pf-next]') as HTMLButtonElement).focus();
    const onNext = (e: Event) => {
      if (!(e.target as Element).closest('[data-pf-next]')) return;
      root.removeEventListener('click', onNext);
      round += 1;
      if (round < ROUNDS.length) preview(); else gallery();
    };
    root.addEventListener('click', onNext);
  }

  /** Lámina final: originales arriba, tus versiones abajo, lista para guardar o compartir. */
  function sheet(): HTMLCanvasElement {
    const scale = 10, cell = 140, pad = 20;
    const c = document.createElement('canvas');
    c.width = pad + results.length * (cell + pad);
    c.height = 2 * cell + 3 * pad + 30;
    const ctx = c.getContext('2d') as CanvasRenderingContext2D;
    ctx.fillStyle = '#140d07';
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = '#f0cb74';
    ctx.font = '14px monospace';
    ctx.fillText('Pixel Forge · osbgx.dev/sobre-mi', pad, 22);
    results.forEach((r, i) => {
      const x = pad + i * (cell + pad);
      const draw = (s: Sprite, y: number) => {
        const w = s.rows[0].length * scale, h = s.rows.length * scale;
        ctx.fillStyle = '#21160c';
        ctx.fillRect(x, y, cell, cell);
        drawSprite(ctx, s, x + (cell - w) / 2, y + (cell - h) / 2, scale);
      };
      draw(r.target, 30 + pad);
      draw({ rows: r.painted.map(row => row.join('')), pal: r.target.pal }, 30 + 2 * pad + cell);
      ctx.fillStyle = '#8ecf84';
      ctx.fillText(`${r.acc}%`, x + 4, 30 + 2 * pad + 2 * cell - 6);
    });
    return c;
  }

  function gallery() {
    const avg = Math.round(accTotal / ROUNDS.length);
    setHud(`🎨 Precisión promedio ${avg}%`);
    const canvas = sheet();
    const url = canvas.toDataURL('image/png');
    const canShare = typeof navigator.share === 'function' && typeof navigator.canShare === 'function';
    const final = { score: accTotal, summary: `Precisión promedio ${avg}% en ${ROUNDS.length} sprites`, stats: { accuracy: avg, best: Math.max(...results.map(r => r.acc)) } };
    progress(final);
    root.innerHTML = `
      <div class="pf">
        <img class="pf-sheet" src="${url}" alt="Tu lámina de Pixel Forge: originales arriba y tus versiones abajo" />
        <p class="pf-acc">Precisión promedio: ${avg}%</p>
        <div class="an-end-actions">
          ${canShare ? '<button type="button" class="an-btn" data-pf-share>Compartir</button>' : ''}
          <a class="an-btn" href="${url}" download="pixel-forge.png">Descargar PNG</a>
          <button type="button" class="an-btn an-btn-primary" data-pf-finish>Terminar</button>
        </div>
      </div>`;
    const onClick = async (e: Event) => {
      const t = e.target as Element;
      if (t.closest('[data-pf-share]')) {
        canvas.toBlob(async blob => {
          if (!blob) return;
          const file = new File([blob], 'pixel-forge.png', { type: 'image/png' });
          try {
            if (navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: 'Pixel Forge' });
          } catch { /* cancelado */ }
        });
      }
      if (t.closest('[data-pf-finish]') && !over) {
        over = true;
        root.removeEventListener('click', onClick);
        end(final);
      }
    };
    root.addEventListener('click', onClick);
  }

  preview();
  return () => {
    over = true;
    timers.forEach(t => window.clearTimeout(t));
    cleanupRound();
  };
}
