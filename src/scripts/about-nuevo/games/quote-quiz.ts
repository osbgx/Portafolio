import type { GameApi } from '../types';

/**
 * ¿De dónde es la frase?: aparece una cita real de una obra (juego, serie, película, anime) y hay
 * que adivinar de cuál viene. 10 rondas, 4 opciones (teclas 1–4). Cada acierto agrega la carta al
 * álbum de Dev Lore. Prioriza las cartas que todavía no tenés.
 */
const ROUNDS = 10;
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));

export function start(api: GameApi) {
  const { root, data, sfx, setHud, end, unlockLore, loreSeen, progress } = api;
  const lore = data.lore;
  const quizIds = lore.map((_, i) => i).filter(i => lore[i].quiz);
  const sources = [...new Set(quizIds.map(i => lore[i].source))];
  const seen = new Set(loreSeen());
  const pending = quizIds.filter(i => !seen.has(i)).sort(() => Math.random() - 0.5);
  const rest = quizIds.filter(i => seen.has(i)).sort(() => Math.random() - 0.5);
  const order = [...pending, ...rest].slice(0, ROUNDS);

  let round = 0;
  let correct = 0;
  let streak = 0;
  let bestStreak = 0;
  let newCards = 0;
  let score = 0;
  let locked = false;
  let timer = 0;
  let options: string[] = [];

  root.innerHTML = `
    <div class="qq">
      <blockquote class="qq-quote" aria-live="polite"></blockquote>
      <div class="qq-options" role="group" aria-label="¿De qué obra es la frase?"></div>
      <div class="qq-after" aria-live="polite"></div>
      <p class="rr-help">Elegí la obra (1 2 3 4 o tocando). Cada acierto suma una carta a tu álbum de Dev Lore.</p>
    </div>`;
  const quoteEl = root.querySelector('.qq-quote') as HTMLElement;
  const optsEl = root.querySelector('.qq-options') as HTMLElement;
  const afterEl = root.querySelector('.qq-after') as HTMLElement;

  const hud = () => setHud(`📚 ${Math.min(round + 1, ROUNDS)}/${ROUNDS} · ${correct} aciertos · racha ${streak} · ${score} pts`);

  function showRound() {
    locked = false;
    const entry = lore[order[round]];
    const wrong = sources.filter(s => s !== entry.source).sort(() => Math.random() - 0.5).slice(0, 3);
    options = [entry.source, ...wrong].sort(() => Math.random() - 0.5);
    quoteEl.textContent = `“${entry.quote}”`;
    optsEl.innerHTML = options.map((o, i) => `<button type="button" class="qq-opt" data-opt="${i}"><span aria-hidden="true">${i + 1}</span>${esc(o)}</button>`).join('');
    afterEl.innerHTML = '';
    hud();
  }

  function answer(i: number) {
    if (locked || !options[i]) return;
    locked = true;
    const index = order[round];
    const entry = lore[index];
    const ok = options[i] === entry.source;
    optsEl.querySelectorAll<HTMLButtonElement>('.qq-opt').forEach((b, j) => {
      b.disabled = true;
      if (options[j] === entry.source) b.classList.add('is-right');
      else if (j === i) b.classList.add('is-wrong');
    });
    if (ok) {
      correct += 1;
      streak += 1;
      bestStreak = Math.max(bestStreak, streak);
      score += 10 + Math.min(streak - 1, 5) * 2;
      const isNew = unlockLore(index);
      if (isNew) newCards += 1;
      sfx.win();
      afterEl.innerHTML = `<p class="qq-tag">${isNew ? '★ Carta nueva para el álbum' : 'Ya tenías esta carta'} · ${esc(entry.category)}</p><p>${esc(entry.description)}</p>`;
    } else {
      streak = 0;
      sfx.miss();
      afterEl.innerHTML = `<p class="qq-tag">Era de ${esc(entry.source)}</p><p>${esc(entry.description)}</p>`;
    }
    afterEl.insertAdjacentHTML('beforeend', `<button type="button" class="an-btn an-btn-primary qq-next">${round + 1 >= ROUNDS ? 'Ver resultado' : 'Siguiente frase →'}</button>`);
    (afterEl.querySelector('.qq-next') as HTMLButtonElement).focus();
    round += 1;
    hud();
    if (round >= ROUNDS) progress({ score, summary: `${correct} de ${ROUNDS} aciertos · mejor racha ${bestStreak} · ${newCards} cartas nuevas`, stats: { correct, newCards, bestStreak } });
  }

  function next() {
    if (round >= ROUNDS) {
      end({
        score,
        summary: `${correct} de ${ROUNDS} aciertos · mejor racha ${bestStreak} · ${newCards} cartas nuevas`,
        stats: { correct, newCards, bestStreak },
      });
      return;
    }
    showRound();
    (optsEl.querySelector('.qq-opt') as HTMLButtonElement | null)?.focus();
  }

  const onClick = (e: Event) => {
    const t = e.target as Element;
    const o = t.closest<HTMLElement>('[data-opt]');
    if (o) return answer(Number(o.dataset.opt));
    if (t.closest('.qq-next')) next();
  };
  const onKey = (e: KeyboardEvent) => {
    if (['1', '2', '3', '4'].includes(e.key) && !locked) { e.preventDefault(); answer(Number(e.key) - 1); }
  };
  root.addEventListener('click', onClick);
  document.addEventListener('keydown', onKey);
  showRound();

  return () => {
    window.clearTimeout(timer);
    root.removeEventListener('click', onClick);
    document.removeEventListener('keydown', onKey);
  };
}
