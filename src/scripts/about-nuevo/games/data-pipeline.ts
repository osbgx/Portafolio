import type { GameApi } from '../types';

/**
 * Data Pipeline: rotá las piezas de tubería para que los datos lleguen de la fuente (izquierda)
 * al dashboard (derecha). Tres niveles en 90 segundos; cada nivel resuelto desbloquea una carta
 * de Dev Lore de Datos, Automatización o Arquitectura.
 * Tocá una pieza (o Enter/Espacio) para girarla; flechas para moverte por la grilla.
 */
const N = 1, E = 2, S = 4, W = 8;
const DIRS = [
  { bit: N, dx: 0, dy: -1, opp: S },
  { bit: E, dx: 1, dy: 0, opp: W },
  { bit: S, dx: 0, dy: 1, opp: N },
  { bit: W, dx: -1, dy: 0, opp: E },
];
const LEVELS = [{ cols: 4, rows: 4 }, { cols: 5, rows: 5 }, { cols: 6, rows: 5 }];
const DURATION = 90;
const LORE_CATS = ['Data and optimization', 'Automation and tooling', 'Architecture and refactor'];
const SHAPES = [N | S, N | E, N | E | S]; // recta, codo, T (para piezas de relleno)

const rotate = (m: number) => ((m << 1) | (m >> 3)) & 15;

export function start(api: GameApi) {
  const { root, data, sfx, setHud, end, unlockLore, loreSeen } = api;
  let level = 0;
  let cells: number[] = [];
  let cols = 0, rows = 0, srcRow = 0, sinkRow = 0;
  let rotations = 0;
  let solved = 0;
  let newCards = 0;
  let over = false;
  let busy = false;
  const startAt = performance.now();
  let tick = 0;
  // Patito de goma (Mochila): una pista por nivel que marca una pieza del camino mal girada.
  let solution = new Map<number, number>();
  let hintUsed = false;
  let hintCell = -1;
  const timers: number[] = [];

  const left = () => Math.max(0, Math.ceil(DURATION - (performance.now() - startAt) / 1000));
  const hud = () => setHud(`⏱ ${left()}s · 🛢 Nivel ${level + 1}/${LEVELS.length} · ${solved * 100} pts`);

  function generate() {
    ({ cols, rows } = LEVELS[level]);
    srcRow = Math.floor(Math.random() * rows);
    solution = new Map();
    hintUsed = false;
    hintCell = -1;
    sinkRow = Math.floor(Math.random() * rows);
    // Camino aleatorio (DFS con retroceso) de la fuente al dashboard.
    const key = (x: number, y: number) => y * cols + x;
    const path: [number, number][] = [];
    const visited = new Set<number>();
    const dfs = (x: number, y: number): boolean => {
      path.push([x, y]);
      visited.add(key(x, y));
      if (x === cols - 1 && y === sinkRow && path.length >= cols + 1) return true;
      const order = [...DIRS].sort(() => Math.random() - 0.5);
      for (const d of order) {
        const nx = x + d.dx, ny = y + d.dy;
        if (nx < 0 || ny < 0 || nx >= cols || ny >= rows || visited.has(key(nx, ny))) continue;
        if (dfs(nx, ny)) return true;
      }
      path.pop();
      return false;
    };
    if (!dfs(0, srcRow)) { visited.clear(); path.length = 0; dfs(0, srcRow); }
    cells = Array.from({ length: cols * rows }, () => {
      let m = SHAPES[Math.floor(Math.random() * SHAPES.length)];
      for (let r = Math.floor(Math.random() * 4); r > 0; r--) m = rotate(m);
      return m;
    });
    path.forEach(([x, y], i) => {
      let m = 0;
      const link = (p: [number, number] | undefined) => {
        if (!p) return;
        const d = DIRS.find(dd => dd.dx === p[0] - x && dd.dy === p[1] - y);
        if (d) m |= d.bit;
      };
      link(path[i - 1]);
      link(path[i + 1]);
      if (i === 0) m |= W;
      if (i === path.length - 1) m |= E;
      solution.set(key(x, y), m);
      // Codos/rectas de 2 brazos; si quedó con 1 solo brazo (no pasa), se completa.
      for (let r = Math.floor(Math.random() * 4); r > 0; r--) m = rotate(m);
      cells[key(x, y)] = m;
    });
    // Si por azar ya está resuelto, se gira la primera pieza.
    if (flow().done) cells[key(0, srcRow)] = rotate(cells[key(0, srcRow)]);
  }

  function flow() {
    const reached = new Set<number>();
    const start = srcRow * cols;
    if (!(cells[start] & W)) return { reached, done: false };
    const queue = [start];
    reached.add(start);
    let done = false;
    while (queue.length) {
      const i = queue.shift() as number;
      const x = i % cols, y = Math.floor(i / cols);
      if (x === cols - 1 && y === sinkRow && cells[i] & E) done = true;
      for (const d of DIRS) {
        if (!(cells[i] & d.bit)) continue;
        const nx = x + d.dx, ny = y + d.dy;
        if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
        const j = ny * cols + nx;
        if (reached.has(j) || !(cells[j] & d.opp)) continue;
        reached.add(j);
        queue.push(j);
      }
    }
    return { reached, done };
  }

  function render(focusIndex = -1) {
    const { reached, done } = flow();
    root.innerHTML = `
      <div class="dp">
        <div class="dp-board" style="--cols:${cols}">
          <div class="dp-ends">${Array.from({ length: rows }, (_, y) => `<span class="${y === srcRow ? 'is-src' : ''}">${y === srcRow ? 'DB' : ''}</span>`).join('')}</div>
          <div class="dp-grid" role="group" aria-label="Tuberías: girá las piezas para conectar la base de datos con el dashboard">
            ${cells.map((m, i) => `<button type="button" class="dp-cell${reached.has(i) ? ' is-flow' : ''}${i === hintCell && cells[i] !== solution.get(i) ? ' is-hint' : ''}" data-cell="${i}" aria-label="Pieza ${i + 1}${reached.has(i) ? ', con datos' : ''}">
              ${DIRS.map(d => (m & d.bit ? `<i class="dp-arm dp-${['n', 'e', 's', 'w'][DIRS.indexOf(d)]}"></i>` : '')).join('')}<i class="dp-core"></i></button>`).join('')}
          </div>
          <div class="dp-ends">${Array.from({ length: rows }, (_, y) => `<span class="${y === sinkRow ? 'is-sink' : ''}${y === sinkRow && done ? ' is-on' : ''}">${y === sinkRow ? '📊' : ''}</span>`).join('')}</div>
        </div>
        ${api.perk ? `<p class="dp-tools"><button type="button" class="an-btn an-btn-sm" data-duck${hintUsed ? ' disabled' : ''}>Preguntarle al patito${hintUsed ? ' (ya usado en este nivel)' : ''}</button></p>` : ''}
        <p class="dp-msg" aria-live="polite"></p>
        <p class="rr-help">Tocá una pieza para girarla (o Enter). Flechas para moverte. Los datos fluyen en dorado.</p>
      </div>`;
    if (focusIndex >= 0) (root.querySelector(`[data-cell="${focusIndex}"]`) as HTMLButtonElement | null)?.focus();
    return done;
  }

  function solve() {
    busy = true;
    solved += 1;
    sfx.win();
    const seen = new Set(loreSeen());
    const pool = data.lore.map((l, i) => ({ l, i })).filter(x => LORE_CATS.includes(x.l.category));
    const pick = pool.filter(x => !seen.has(x.i))[0] ?? pool[Math.floor(Math.random() * pool.length)];
    let msg = `¡Datos en el dashboard! Nivel ${level + 1} resuelto.`;
    if (pick) {
      const isNew = unlockLore(pick.i);
      if (isNew) newCards += 1;
      msg += ` ${isNew ? 'Carta nueva' : 'Carta'} “${pick.l.quote}” (${pick.l.source}).`;
    }
    (root.querySelector('.dp-msg') as HTMLElement).textContent = msg;
    timers.push(window.setTimeout(() => {
      level += 1;
      if (level >= LEVELS.length) return finish();
      busy = false;
      generate();
      render(0);
      hud();
    }, 2200));
  }

  function finish() {
    if (over) return;
    over = true;
    window.clearInterval(tick);
    const bonus = solved === LEVELS.length ? left() * 2 : 0;
    end({
      score: solved * 100 + bonus,
      summary: `${solved} de ${LEVELS.length} pipelines conectados · ${rotations} giros${bonus ? ` · ${left()}s de sobra` : ''} · ${newCards} cartas nuevas`,
      stats: { solved, rotations, newCards },
    });
  }

  const onClick = (e: Event) => {
    if ((e.target as Element).closest('[data-duck]')) {
      if (busy || over || hintUsed) return;
      hintUsed = true;
      hintCell = [...solution.keys()].find(i => cells[i] !== solution.get(i)) ?? -1;
      render(hintCell);
      (root.querySelector('.dp-msg') as HTMLElement).textContent = hintCell >= 0
        ? `El patito mira la pieza ${hintCell + 1} con desconfianza. Esa está mal girada.`
        : 'El patito no ve nada raro en el camino.';
      sfx.hit();
      return;
    }
    const b = (e.target as Element).closest<HTMLElement>('[data-cell]');
    if (!b || busy || over) return;
    const i = Number(b.dataset.cell);
    cells[i] = rotate(cells[i]);
    rotations += 1;
    sfx.hit();
    if (render(i)) solve();
  };
  const onKey = (e: KeyboardEvent) => {
    const cur = (document.activeElement as HTMLElement | null)?.closest<HTMLElement>('[data-cell]');
    if (!cur || !root.contains(cur)) return;
    const i = Number(cur.dataset.cell);
    const moves: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -cols, ArrowDown: cols };
    if (e.key in moves) {
      const j = i + moves[e.key];
      if (j < 0 || j >= cells.length || (Math.abs(moves[e.key]) === 1 && Math.floor(j / cols) !== Math.floor(i / cols))) return;
      e.preventDefault();
      (root.querySelector(`[data-cell="${j}"]`) as HTMLButtonElement).focus();
    }
  };
  root.addEventListener('click', onClick);
  document.addEventListener('keydown', onKey);
  generate();
  render(0);
  hud();
  tick = window.setInterval(() => { if (!over) { hud(); if (left() <= 0) finish(); } }, 250);

  return () => {
    over = true;
    window.clearInterval(tick);
    timers.forEach(t => window.clearTimeout(t));
    root.removeEventListener('click', onClick);
    document.removeEventListener('keydown', onKey);
  };
}
