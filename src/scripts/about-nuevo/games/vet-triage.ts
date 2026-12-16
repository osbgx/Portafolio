import { BIRD, CATS, DOG, POSSUM, spriteURL } from '../pixel';
import type { GameApi } from '../types';

/**
 * Triaje veterinario: llegan tres casos a la vez y hay que atender primero el más urgente.
 * 8 rondas. Acertar suma más si es rápido; equivocarse muestra por qué era otro.
 * Teclado: 1 2 3. Sin presión de tiempo extrema: es el juego tranquilo de la guild.
 */
const ROUNDS = 8;
const CASES: { text: string; level: 3 | 2 | 1 }[] = [
  { text: 'Atropellado, no apoya una pata', level: 3 },
  { text: 'Respira con dificultad', level: 3 },
  { text: 'Herida abierta que sangra', level: 3 },
  { text: 'Bebé sin mamá, frío y sin comer', level: 3 },
  { text: 'Convulsiones hace un rato', level: 3 },
  { text: 'No come hace dos días', level: 2 },
  { text: 'Vómitos y decaimiento', level: 2 },
  { text: 'Deshidratado después del calor', level: 2 },
  { text: 'Ojitos con mucha secreción', level: 2 },
  { text: 'Diarrea desde ayer', level: 2 },
  { text: 'Castración pendiente', level: 1 },
  { text: 'Le toca desparasitar', level: 1 },
  { text: 'Pulgas, pero está activo', level: 1 },
  { text: 'Vacunas pendientes', level: 1 },
  { text: 'Uñas largas, nada más', level: 1 },
];
const WHY: Record<number, string> = {
  3: 'Era una urgencia: hay riesgo de vida si espera.',
  2: 'Necesitaba atención hoy, pero podía esperar unos minutos.',
  1: 'Es importante, pero se puede programar.',
};
const LABEL: Record<number, string> = { 3: 'Urgente', 2: 'Hoy', 1: 'Programable' };

export function start(api: GameApi) {
  const { root, sfx, setHud, end } = api;
  const animals = [...CATS.map(c => spriteURL(c, 5)), spriteURL(DOG, 5), spriteURL(POSSUM, 5), spriteURL(BIRD, 6)];
  let round = 0;
  let correct = 0;
  let score = 0;
  let roundStart = 0;
  let locked = false;
  let over = false;
  let current: { text: string; level: number; img: string }[] = [];
  let timer = 0;

  root.innerHTML = `
    <div class="vt">
      <p class="vt-q">¿A quién atendés primero?</p>
      <div class="vt-cases" role="group" aria-label="Casos en la sala de espera"></div>
      <p class="vt-feedback" aria-live="polite"></p>
      <p class="rr-help">Elegí el caso más urgente (1 2 3 o tocándolo).</p>
    </div>`;
  const casesEl = root.querySelector('.vt-cases') as HTMLElement;
  const feedback = root.querySelector('.vt-feedback') as HTMLElement;

  function newRound() {
    locked = false;
    feedback.textContent = '';
    // Siempre hay un caso claramente más urgente que el resto.
    const top = 2 + Math.floor(Math.random() * 2) as 2 | 3;
    const pool = [...CASES].sort(() => Math.random() - 0.5);
    const first = pool.find(c => c.level === top) as (typeof CASES)[number];
    const rest = pool.filter(c => c.level < top).slice(0, 2);
    current = [first, ...rest].sort(() => Math.random() - 0.5).map(c => ({ ...c, img: animals[Math.floor(Math.random() * animals.length)] }));
    casesEl.innerHTML = current.map((c, i) => `
      <button type="button" class="vt-case" data-case="${i}">
        <span class="vt-key" aria-hidden="true">${i + 1}</span>
        <img src="${c.img}" alt="" width="50" height="40" />
        <span>${c.text}</span>
      </button>`).join('');
    roundStart = performance.now();
    hud();
  }

  const hud = () => setHud(`🩺 Ronda ${Math.min(round + 1, ROUNDS)}/${ROUNDS} · ${correct} bien · ${score} pts`);

  function choose(i: number) {
    if (locked || over || !current[i]) return;
    locked = true;
    const max = Math.max(...current.map(c => c.level));
    const ok = current[i].level === max;
    const buttons = [...casesEl.querySelectorAll<HTMLButtonElement>('.vt-case')];
    buttons.forEach((b, j) => {
      b.disabled = true;
      const tag = document.createElement('em');
      tag.textContent = LABEL[current[j].level];
      b.appendChild(tag);
      b.classList.add(`is-l${current[j].level}`);
      if (j === i) b.classList.add(ok ? 'is-right' : 'is-wrong');
    });
    const secs = (performance.now() - roundStart) / 1000;
    if (ok) {
      correct += 1;
      const pts = 15 + Math.max(0, Math.round(10 - secs * 2));
      score += pts;
      feedback.textContent = `+${pts} · Bien. ${WHY[max]}`;
      sfx.win();
    } else {
      feedback.textContent = `Ese podía esperar. ${WHY[max]}`;
      sfx.miss();
    }
    round += 1;
    hud();
    timer = window.setTimeout(() => {
      if (round >= ROUNDS) {
        over = true;
        end({ score, summary: `${correct} de ${ROUNDS} casos atendidos en el orden correcto`, stats: { correct } });
      } else newRound();
    }, ok ? 1300 : 2400);
  }

  const onClick = (e: Event) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-case]');
    if (b) choose(Number(b.dataset.case));
  };
  const onKey = (e: KeyboardEvent) => {
    if (['1', '2', '3'].includes(e.key)) { e.preventDefault(); choose(Number(e.key) - 1); }
  };
  root.addEventListener('click', onClick);
  document.addEventListener('keydown', onKey);
  newRound();

  return () => {
    over = true;
    window.clearTimeout(timer);
    root.removeEventListener('click', onClick);
    document.removeEventListener('keydown', onKey);
  };
}
