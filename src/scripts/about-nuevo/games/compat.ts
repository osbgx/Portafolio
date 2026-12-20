import type { GameApi } from '../types';

/**
 * ¿Qué tipo de geek sos?: test de personalidad friki de 16 preguntas.
 * Cada opción suma puntos a uno o dos arquetipos. Al final: tu arquetipo, el mío
 * (calculado con mis respuestas reales) y cuánto nos parecemos. Teclas 1–6.
 */
type Arch = 'M' | 'S' | 'B' | 'E' | 'H' | 'A';
const ARCHS: Record<Arch, { name: string; icon: string; desc: string; color: string }> = {
  M: { name: 'Mago Arquitecto', icon: '🧙', desc: 'Ves el mapa completo antes de moverte. Planificás, conectás sistemas y disfrutás cuando todo funciona solo.', color: '#b989e2' },
  S: { name: 'Speedrunner', icon: '⚡', desc: 'Rápido, competitivo y obsesionado con la ruta óptima. Si se puede hacer en menos tiempo, lo vas a intentar.', color: '#f0cb74' },
  B: { name: 'Bardo del Lore', icon: '🎻', desc: 'Vivís por las historias, el OST que te rompe, el arco del personaje, la frase que te queda para siempre.', color: '#dc82a8' },
  E: { name: 'Explorador Sandbox', icon: '🧭', desc: 'La curiosidad manda. Te desviás del camino, rompés cosas para entenderlas y encontrás secretos que nadie buscaba.', color: '#78d3cf' },
  H: { name: 'Healer de la Party', icon: '💚', desc: 'Nadie se queda atrás con vos. Cuidás al equipo, rescatás al que lo necesita y la victoria vale si llegan todos.', color: '#8ecf84' },
  A: { name: 'Artesano Pixel', icon: '🎨', desc: 'Creás cosas con las manos, como sprites, mods, setups y detalles que nadie pidió pero todos notan.', color: '#df8a45' },
};

/** opts: [texto, puntos por arquetipo]. me: mis respuestas reales (índice → peso). */
type Q = { q: string; opts: [string, Partial<Record<Arch, number>>][]; me: Record<number, number> };
const QUESTIONS: Q[] = [
  { q: 'Empezás un RPG nuevo. ¿Qué hacés primero?', opts: [['Estudio el árbol de habilidades', { M: 2 }], ['Salgo directo a la primera misión', { S: 2 }], ['Hablo con todos los NPC', { B: 2 }], ['Voy al lado opuesto del mapa', { E: 2 }], ['Paso una hora en el editor de personaje', { A: 2 }]], me: { 2: 1 } },
  { q: '¿Cuál es tu rol en la party?', opts: [['Estratega', { M: 2 }], ['DPS', { S: 2 }], ['Healer o soporte', { H: 2 }], ['El que fabrica el equipo', { A: 2 }], ['El que cuenta la historia en la fogata', { B: 2 }]], me: { 0: 1 } },
  { q: 'Un bug imposible a las 2 AM.', opts: [['Diagramo el sistema', { M: 2 }], ['Pruebo cosas rápido', { S: 2 }], ['Lo rompo más para entenderlo', { E: 2 }], ['Se lo explico al rubber duck o al equipo', { H: 1, M: 1 }]], me: { 3: 1 } },
  { q: '¿Qué anime te define?', opts: [['Steins;Gate', { M: 2 }], ['One Punch Man', { S: 2 }], ['Violet Evergarden', { B: 2 }], ['Made in Abyss', { E: 2 }], ['Vinland Saga', { B: 1, H: 1 }], ['Dr. Stone', { A: 1, M: 1 }]], me: { 4: 1 } },
  { q: 'En Minecraft…', opts: [['Granja automática con redstone', { M: 2 }], ['Speedrun al dragón', { S: 2 }], ['Cuevas sin rumbo', { E: 2 }], ['Construcción linda o pixel art', { A: 2 }], ['Un refugio para los animales', { H: 2 }]], me: { 3: 1, 0: 1 } },
  { q: 'Música para programar.', opts: [['Lo-fi o silencio', { M: 2 }], ['Algo rápido', { S: 2 }], ['OST que te rompe el corazón', { B: 2 }], ['Vocaloid a volumen cuestionable', { A: 1, B: 1 }], ['La playlist de siempre en repetición', { M: 1 }]], me: { 0: 1 } },
  { q: 'Encontrás un gatito en la calle.', opts: [['Lo rescato sin pensar', { H: 2 }], ['Armo un plan de adopción', { M: 2 }], ['Le invento una historia', { B: 2 }], ['Lo sigo, quizás tenga hermanitos y mamá cerca', { E: 1, H: 1 }]], me: { 3: 1 } },
  { q: 'Tu setup ideal.', opts: [['Ordenado, cables gestionados', { M: 2 }], ['RGB y 240 Hz', { S: 2 }], ['Lleno de figuras y pósters', { B: 1, A: 1 }], ['Plantas y un gato durmiendo', { H: 2 }], ['Mesa con herramientas a medio usar', { A: 2 }]], me: { 0: 1, 1: 1, 2: 1, 3: 1, 4: 1 } },
  { q: 'Aparece una side quest en plena misión principal.', opts: [['La anoto para después', { M: 2 }], ['La ignoro, la main primero', { S: 2 }], ['La hago ya, seguro tiene lore', { B: 2 }], ['La hago y me pierdo tres horas', { E: 2 }]], me: { 3: 1 } },
  { q: 'Elegí un superpoder dev.', opts: [['Ver la arquitectura entera de un sistema', { M: 2 }], ['Tipear sin errores a 200 wpm', { S: 2 }], ['Explicar todo con analogías de anime', { B: 2 }], ['Que nadie del equipo quede atrás', { H: 2 }], ['Que todo lo que hago se vea hermoso', { A: 2 }]], me: { 0: 1 } },
  { q: 'Tu clase de D&D.', opts: [['Mago', { M: 2 }], ['Pícaro', { S: 2 }], ['Bardo', { B: 2 }], ['Clérigo', { H: 2 }], ['Explorador', { E: 2 }], ['Artífice', { A: 2 }]], me: { 0: 1 } },
  { q: 'Tu tipo de villano favorito.', opts: [['El genio con un plan de 10 pasos', { M: 2 }], ['El rival que siempre te alcanza', { S: 2 }], ['El trágico que tenía algo de razón', { B: 2 }], ['El misterio que nunca se explica', { E: 2 }]], me: { 2: 1 } },
  { q: 'Terminás un juego. ¿Y ahora?', opts: [['Lo completo al 100%', { M: 1, E: 1 }], ['Lo rejuego más rápido', { S: 2 }], ['Leo teorías del lore', { B: 2 }], ['Hago fanart o mods', { A: 2 }], ['Busco otro parecido para seguir', { E: 2 }]], me: { 0: 1, 1: 1, 2: 1, 3: 0.5, 4: 1 } },
  { q: 'Se acerca un deadline.', opts: [['Lo planifiqué desde el día uno', { M: 2 }], ['Modo turbo de último momento', { S: 2 }], ['Me motivo pensando que es el arco final', { B: 2 }], ['Me aseguro de que el equipo llegue bien', { H: 2 }]], me: { 0: 1 } },
  { q: '¿Qué te da más satisfacción?', opts: [['Un sistema que funciona solo', { M: 2 }], ['Ganar por un segundo', { S: 2 }], ['Una historia que te deja pensando', { B: 2 }], ['Descubrir un secreto que nadie encontró', { E: 2 }], ['Ver bien a alguien que ayudaste', { H: 2 }], ['Terminar algo hecho a mano', { A: 2 }]], me: { 4: 1 } },
  { q: 'Son las 3 AM y no dormís.', opts: [['Refactor', { M: 2 }], ['Partidas ranked', { S: 2 }], ['Maratón de anime', { B: 2 }], ['Agujero de Wikipedia', { E: 2 }], ['Cuidando a los gatos', { H: 2 }], ['Dibujando pixel art', { A: 2 }]], me: { 2: 1 } },
];

const KEYS = Object.keys(ARCHS) as Arch[];
const empty = (): Record<Arch, number> => ({ M: 0, S: 0, B: 0, E: 0, H: 0, A: 0 });
const top = (v: Record<Arch, number>) => KEYS.reduce((a, k) => (v[k] > v[a] ? k : a), KEYS[0]);

/** Mi perfil: cada pregunta reparte su peso entre las opciones que elegí. */
const MINE = (() => {
  const v = empty();
  QUESTIONS.forEach(q => {
    const total = Object.values(q.me).reduce((a, b) => a + b, 0);
    Object.entries(q.me).forEach(([i, w]) => Object.entries(q.opts[Number(i)][1]).forEach(([k, p]) => { v[k as Arch] += (p as number) * (w / total); }));
  });
  return v;
})();

/** Coincidencia en una pregunta: total si elegiste algo que yo también elegí; parcial si apunta a un arquetipo de mis respuestas. */
function agreement(q: Q, pick: number) {
  const max = Math.max(...Object.values(q.me));
  if (q.me[pick] !== undefined) return q.me[pick] / max;
  const mineArchs = new Set(Object.keys(q.me).flatMap(i => Object.keys(q.opts[Number(i)][1])));
  return Object.keys(q.opts[pick][1]).some(k => mineArchs.has(k)) ? 0.4 : 0;
}

const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));

export function start(api: GameApi) {
  const { root, sfx, setHud, end } = api;
  let i = 0;
  let over = false;
  const picks: number[] = [];
  const yours = empty();

  root.innerHTML = `
    <div class="qq">
      <p class="qq-quote" aria-live="polite"></p>
      <div class="qq-options" role="group" aria-label="Tu respuesta"></div>
      <p class="rr-help">Elegí lo que más te representa (1 a 6 o tocando). No hay respuestas correctas.</p>
    </div>`;
  const qEl = root.querySelector('.qq-quote') as HTMLElement;
  const optsEl = root.querySelector('.qq-options') as HTMLElement;

  function show() {
    const q = QUESTIONS[i];
    setHud(`🎲 ${i + 1}/${QUESTIONS.length}`);
    qEl.textContent = q.q;
    optsEl.innerHTML = q.opts.map(([t], j) => `<button type="button" class="qq-opt" data-opt="${j}"><span aria-hidden="true">${j + 1}</span>${esc(t)}</button>`).join('');
    (optsEl.querySelector('.qq-opt') as HTMLButtonElement).focus();
  }

  function answer(j: number) {
    const q = QUESTIONS[i];
    if (over || !q.opts[j]) return;
    picks.push(j);
    Object.entries(q.opts[j][1]).forEach(([k, p]) => { yours[k as Arch] += p as number; });
    sfx.hit();
    i += 1;
    if (i < QUESTIONS.length) show();
    else result();
  }

  const pct = () => Math.round((picks.reduce((a, p, k) => a + agreement(QUESTIONS[k], p), 0) / QUESTIONS.length) * 100);
  const bars = (v: Record<Arch, number>) => {
    const max = Math.max(...KEYS.map(k => v[k])) || 1;
    return KEYS.map(k => ({ k, w: v[k] / max }));
  };

  function card(you: Arch, me: Arch, p: number): HTMLCanvasElement {
    const c = document.createElement('canvas');
    c.width = 640; c.height = 360;
    const ctx = c.getContext('2d') as CanvasRenderingContext2D;
    ctx.fillStyle = '#140d07'; ctx.fillRect(0, 0, 640, 360);
    ctx.strokeStyle = '#b8862e'; ctx.lineWidth = 6; ctx.strokeRect(3, 3, 634, 354);
    ctx.fillStyle = '#f0cb74'; ctx.font = '18px monospace';
    ctx.fillText('¿Qué tipo de geek sos?', 28, 44);
    const col = (x: number, label: string, a: Arch, v: Record<Arch, number>) => {
      ctx.fillStyle = 'rgba(241,229,206,0.65)'; ctx.font = '14px monospace'; ctx.fillText(label, x, 86);
      ctx.fillStyle = ARCHS[a].color; ctx.font = 'bold 22px monospace'; ctx.fillText(ARCHS[a].name, x, 116);
      bars(v).forEach(({ k, w }, n) => {
        ctx.fillStyle = 'rgba(241,229,206,0.85)'; ctx.font = '11px monospace'; ctx.fillText(ARCHS[k].name, x, 148 + n * 22);
        ctx.fillStyle = '#2a1d10'; ctx.fillRect(x + 134, 137 + n * 22, 130, 13);
        ctx.fillStyle = ARCHS[k].color; ctx.fillRect(x + 134, 137 + n * 22, Math.max(3, 130 * w), 13);
      });
    };
    col(28, 'Vos sos', you, yours);
    col(340, 'Osmar es', me, MINE);
    ctx.fillStyle = '#8ecf84'; ctx.font = 'bold 30px monospace';
    ctx.fillText(`Nos parecemos un ${p}%`, 28, 318);
    ctx.fillStyle = '#f0cb74'; ctx.font = '13px monospace';
    ctx.fillText('osbgx.dev/sobre-mi', 480, 342);
    return c;
  }

  function result() {
    over = true;
    const you = top(yours);
    const me = top(MINE);
    const p = pct();
    setHud(`🎲 Nos parecemos un ${p}%`);
    const final = { score: p, summary: `Sos ${ARCHS[you].name} · Osmar es ${ARCHS[me].name} · ${p}% de parecido`, stats: { compat: p } };
    api.progress(final);
    const canvas = card(you, me, p);
    const url = canvas.toDataURL('image/png');
    const canShare = typeof navigator.share === 'function' && typeof navigator.canShare === 'function';
    const note = you === me
      ? 'Mismo arquetipo. Armaríamos una party muy coordinada.'
      : p >= 60 ? 'Distinto arquetipo, pero pensamos parecido. Buena combinación para un co-op.'
      : 'Builds distintas, justo lo que necesita una party equilibrada.';
    const col = (label: string, a: Arch) => `<div class="gq-col"><p class="gq-label">${label}</p><p class="gq-arch" style="color:${ARCHS[a].color}">${ARCHS[a].icon} ${ARCHS[a].name}</p><p>${ARCHS[a].desc}</p></div>`;
    root.innerHTML = `
      <div class="gq">
        <div class="gq-cols">${col('Vos sos', you)}${col('Yo soy', me)}</div>
        <p class="gq-pct">Nos parecemos un ${p}%</p>
        <p class="gq-note">${note}</p>
        <img class="pf-sheet" src="${url}" alt="Tarjeta: vos sos ${ARCHS[you].name}, Osmar es ${ARCHS[me].name}, se parecen un ${p}%" />
        <div class="an-end-actions">
          ${canShare ? '<button type="button" class="an-btn" data-cp-share>Compartir</button>' : ''}
          <a class="an-btn" href="${url}" download="que-tipo-de-geek-sos.png">Descargar tarjeta</a>
          <button type="button" class="an-btn an-btn-primary" data-cp-finish>Terminar</button>
        </div>
      </div>`;
    sfx.win();
    (root.querySelector('[data-cp-finish]') as HTMLButtonElement).focus();
    const onResult = (e: Event) => {
      const t = e.target as Element;
      if (t.closest('[data-cp-share]')) {
        canvas.toBlob(async blob => {
          if (!blob) return;
          const file = new File([blob], 'que-tipo-de-geek-sos.png', { type: 'image/png' });
          try { if (navigator.canShare({ files: [file] })) await navigator.share({ files: [file], title: '¿Qué tipo de geek sos?' }); } catch { /* cancelado */ }
        });
      }
      if (t.closest('[data-cp-finish]')) {
        root.removeEventListener('click', onResult);
        end(final);
      }
    };
    root.addEventListener('click', onResult);
  }

  const onClick = (e: Event) => {
    const o = (e.target as Element).closest<HTMLElement>('[data-opt]');
    if (o) answer(Number(o.dataset.opt));
  };
  const onKey = (e: KeyboardEvent) => {
    const n = Number(e.key);
    if (!over && n >= 1 && n <= 6) { e.preventDefault(); answer(n - 1); }
  };
  root.addEventListener('click', onClick);
  document.addEventListener('keydown', onKey);
  show();

  return () => {
    over = true;
    root.removeEventListener('click', onClick);
    document.removeEventListener('keydown', onKey);
  };
}

/** Mi perfil, para revisarlo en las pruebas. */
export const profile = { mine: MINE, top: top(MINE) };
