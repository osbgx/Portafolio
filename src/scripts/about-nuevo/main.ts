import { createSoundEngine } from './audio';
import {
  BIRD, CAT_ORANGE, DOG, ICON_CUP, ICON_GAMEPAD, ITEM_BOOKMARK, ITEM_DUCK, ITEM_KIT, ITEM_TREATS, ITEM_WAND, POSSUM, spriteURL, type Sprite,
} from './pixel';
import type { AboutNuevoData, GameApi, GameModule, GameResult } from './types';

/* ══════════════ Configuración ══════════════ */

const STORE_KEY = 'osbgx-about-nuevo-v1';

const LEVELS = [
  { name: 'Desconocido', xp: 0, reward: '' },
  { name: 'Conocido', xp: 60, reward: 'Memotest desbloqueado en el Arcade.' },
  { name: 'Amigo', xp: 220, reward: 'Modo noche del cuarto. Probalo con el botón de la luna.' },
  { name: 'Party member', xp: 500, reward: 'Expresiones del avatar y Triaje veterinario desbloqueado.' },
  { name: 'Co-op', xp: 1000, reward: 'Nivel máximo. El final secreto pide el 100% explorado.' },
];

type GameId = 'bug' | 'rescue' | 'memo' | 'feed' | 'keys' | 'vet' | 'quiz' | 'rhythm' | 'boss' | 'adv' | 'pipe' | 'pixel' | 'compat';
const GAMES: Record<GameId, { title: string; level: number; group?: 'michis'; how: string; loader: () => Promise<GameModule>; maxXp: (s: number) => number }> = {
  bug: {
    title: 'Bug Hunt',
    level: 1,
    how: 'Aplastá los bugs antes de que lleguen a producción. Los features dorados no se tocan. Teclado numérico (7 8 9 arriba, 1 2 3 abajo) o tocando.',
    loader: () => import('./games/bug-hunt'),
    maxXp: s => Math.min(60, Math.floor(s / 3)),
  },
  rescue: {
    group: 'michis',
    title: 'Rescue Run',
    level: 1,
    how: 'Acercate a los animales para que te sigan (hasta 3) y llevalos a la caja. Los asustadizos se escapan si llegás corriendo. Hay cuatro niveles (Cuarto, Noche, Lluvia y Patio). Cada especie que rescatás se registra en la Rescue Dex. Flechas, WASD o tocando.',
    loader: () => import('./games/rescue-run'),
    maxXp: s => Math.min(60, Math.floor(s / 2)),
  },
  memo: {
    title: 'Memotest de referencias',
    level: 2,
    how: 'Encontrá los 8 pares. Cada par muestra una frase de algo que me gusta y lo que significa para mí.',
    loader: () => import('./games/memotest'),
    maxXp: s => Math.min(60, Math.floor(s / 3)),
  },
  feed: {
    group: 'michis',
    title: 'Hora de comer',
    level: 1,
    how: 'Los gatos llegan a los platos y cada uno pide su comida, que puede ser seca, húmeda o la que lleva la medicación. Elegí la comida (1 2 3) y servila (Q W E R o tocando) antes de que se les acabe la paciencia.',
    loader: () => import('./games/feeding'),
    maxXp: s => Math.min(60, Math.floor(s / 5)),
  },
  keys: {
    group: 'michis',
    title: 'Gato en el teclado',
    level: 2,
    how: 'Escribí la línea de código. Cuando un gato se sube al teclado te mete letras. Apartalo con cariño (tocándolo o con Enter) y borrá lo que escribió.',
    loader: () => import('./games/keyboard-cat'),
    maxXp: s => Math.min(60, Math.floor(s / 6)),
  },
  vet: {
    group: 'michis',
    title: 'Triaje veterinario',
    level: 4,
    how: 'Llegan tres casos a la vez. Atendé primero el más urgente (1 2 3 o tocando). Son 8 rondas, sin apuro.',
    loader: () => import('./games/vet-triage'),
    maxXp: s => Math.min(60, Math.floor(s / 3)),
  },
  quiz: {
    title: '¿De dónde es la frase?',
    level: 1,
    how: 'Aparece una frase de algo que me gusta (juegos, series, películas, anime) y tenés que adivinar de qué obra es. 10 rondas, 4 opciones (1 2 3 4). Cada acierto suma una carta a tu álbum de Dev Lore.',
    loader: () => import('./games/quote-quiz'),
    maxXp: s => Math.min(60, Math.floor(s / 3)),
  },
  pixel: {
    title: 'Pixel Forge',
    level: 1,
    how: 'Mirá un sprite unos segundos y pintalo de memoria. Son 3 rondas. Al final podés descargar o compartir tu obra.',
    loader: () => import('./games/pixel-forge'),
    maxXp: s => Math.min(60, Math.floor(s / 5)),
  },
  adv: {
    title: 'Aventuras de texto',
    level: 2,
    how: 'Tres side quests reales convertidas en aventuras cortas (con licencias creativas) sobre Arch, el servidor de Minecraft y el primer deploy. Cada una tiene varios finales.',
    loader: () => import('./games/text-adventure'),
    maxXp: s => Math.min(60, Math.floor(s / 4)),
  },
  pipe: {
    title: 'Data Pipeline',
    level: 2,
    how: 'Girá las piezas para que los datos lleguen de la base al dashboard. Tres niveles en 90 segundos; cada uno desbloquea una carta de Dev Lore.',
    loader: () => import('./games/data-pipeline'),
    maxXp: s => Math.min(60, Math.floor(s / 6)),
  },
  rhythm: {
    title: 'Ritmo',
    level: 2,
    how: 'Juego de ritmo sobre una melodía chiptune original con aire de aventura. Tocá D F J K (o las flechas, o el carril en el celular) cuando las notas llegan a la línea. Mejor con sonido.',
    loader: () => import('./games/rhythm'),
    maxXp: s => Math.min(60, Math.floor(s / 150)),
  },
  compat: {
    title: '¿Qué tipo de geek sos?',
    level: 1,
    how: 'Test de personalidad friki con 16 preguntas sobre juegos, anime, código y gatos. Al final ves qué arquetipo sos, cuál soy yo y cuánto nos parecemos, con una tarjeta para descargar o compartir.',
    loader: () => import('./games/compat'),
    maxXp: s => Math.min(40, Math.floor(s / 2.5)),
  },
  boss: {
    title: 'Boss Battle',
    level: 3,
    how: 'Combate por turnos contra mis bosses reales. Tus acciones salen de mi ficha (Debuggear, Refactor, Paciencia, Rubber Duck (revela la debilidad), Café y Fragmento de Tranquilidad). Teclas 1–6.',
    loader: () => import('./games/boss-battle'),
    maxXp: s => Math.min(60, Math.floor(s / 4)),
  },
};

type StoryId = 'crt' | 'cat' | 'laptop' | 'chair' | 'tower';
type ObjectDef = { id: string; x: number; y: number; label: string; icon: Sprite | null; game?: GameId; arcade?: boolean; story?: StoryId };

/* Posiciones en % sobre la imagen del cuarto (1672×941). */
const OBJECTS: ObjectDef[] = [
  { id: 'monitor', x: 40, y: 36, label: 'Monitor · Bug Hunt', icon: ICON_GAMEPAD, game: 'bug' },
  { id: 'catbed', x: 45, y: 80, label: 'Cama de los gatos · Rescue Run', icon: ICON_GAMEPAD, game: 'rescue' },
  { id: 'shelf', x: 82, y: 33, label: 'Estante de figuras · Memotest', icon: ICON_GAMEPAD, game: 'memo' },
  { id: 'gameboy', x: 52, y: 51, label: 'Consola portátil · Arcade', icon: ICON_GAMEPAD, arcade: true },
  { id: 'coffee', x: 58, y: 60, label: 'Taza de café · Hora de comer', icon: ICON_GAMEPAD, game: 'feed' },
  { id: 'keyboard', x: 36, y: 58, label: 'Teclado · Gato en el teclado', icon: ICON_GAMEPAD, game: 'keys' },
  { id: 'rugcat', x: 83, y: 87, label: 'Gato en la alfombra · Triaje veterinario', icon: ICON_GAMEPAD, game: 'vet' },
  { id: 'crt', x: 61, y: 43, label: 'Monitor CRT', icon: null, story: 'crt' },
  { id: 'cat', x: 9, y: 66, label: 'Gato dormido', icon: null, story: 'cat' },
  { id: 'laptop', x: 13, y: 49, label: 'Notebook', icon: null, story: 'laptop' },
  { id: 'poster', x: 9, y: 17, label: 'Póster de Vader · Boss Battle', icon: ICON_GAMEPAD, game: 'boss' },
  { id: 'miku', x: 86, y: 64, label: 'Figura con coletas · Ritmo', icon: ICON_GAMEPAD, game: 'rhythm' },
  { id: 'library', x: 7, y: 88, label: 'Biblioteca · ¿De dónde es la frase?', icon: ICON_GAMEPAD, game: 'quiz' },
  { id: 'book', x: 29, y: 66, label: 'Libro abierto · Aventuras de texto', icon: ICON_GAMEPAD, game: 'adv' },
  { id: 'rubik', x: 15, y: 68, label: 'Cubo Rubik · Data Pipeline', icon: ICON_GAMEPAD, game: 'pipe' },
  { id: 'pixelposters', x: 19, y: 12, label: 'Pósters pixel · Pixel Forge', icon: ICON_GAMEPAD, game: 'pixel' },
  { id: 'chair', x: 71, y: 50, label: 'Silla gamer · Hoja de personaje', icon: null, story: 'chair' },
  { id: 'tower', x: 29, y: 84, label: 'PC de trabajo', icon: null, story: 'tower' },
];
const STORY_IDS = OBJECTS.filter(o => o.story).map(o => o.id);

type State = {
  xp: number;
  found: string[];
  games: Partial<Record<GameId, { plays: number; best: number }>>;
  stats: { bestRescued: number; bestMoves: number };
  missions: string[];
  night: boolean;
  muted: boolean;
  /** Contenido ya visto, por índice o id: alimenta el Diario. */
  seen: { quests: string[]; memories: number[]; bosses: number[]; facts: number[]; equip: number[]; lore: number[] };
  journal: boolean;
  /** Memoria de cada juego (niveles y récords internos) y especies rescatadas en total. */
  mem: Record<string, number>;
  dex: { cat: number; dog: number; possum: number; bird: number };
  /** Easter eggs encontrados (vienen del about original). */
  secrets: string[];
  retro: boolean;
  /** Ítems de la Mochila conseguidos y el que está equipado (uno a la vez). */
  items: string[];
  equipped: string | null;
};

const emptySeen = (): State['seen'] => ({ quests: [], memories: [], bosses: [], facts: [], equip: [], lore: [] });
const freshState = (muted = false): State => ({
  xp: 0, found: [], games: {}, stats: { bestRescued: 0, bestMoves: 0 }, missions: [], night: false, muted,
  seen: emptySeen(), journal: false, mem: {}, dex: { cat: 0, dog: 0, possum: 0, bird: 0 }, secrets: [], retro: false, items: [], equipped: null,
});

const MISSIONS: { id: string; text: string; done: (s: State, level: number) => boolean }[] = [
  { id: 'inspect3', text: 'Inspeccioná 3 objetos del cuarto', done: s => s.found.length >= 3 },
  { id: 'playbug', text: 'Jugá una partida de Bug Hunt', done: s => (s.games.bug?.plays ?? 0) >= 1 },
  { id: 'sheet', text: 'Mirá mi hoja de personaje en la silla gamer', done: s => s.found.includes('chair') },
  { id: 'quests3', text: 'Leé 3 side quests en la notebook', done: s => s.seen.quests.length >= 3 },
  { id: 'feed10', text: 'Alimentá 10 gatos en una partida de Hora de comer', done: s => (s.mem['feed.bestFed'] ?? 0) >= 10 },
  { id: 'rescue5', text: 'Rescatá 5 animales en una partida y desbloqueá la Noche', done: s => s.stats.bestRescued >= 5 },
  { id: 'level2', text: 'Llegá al nivel 2 y desbloqueá el Memotest', done: (_, l) => l >= 2 },
  { id: 'journal', text: 'Abrí el Diario', done: s => s.journal },
  { id: 'keys3', text: 'Escribí 3 líneas en Gato en el teclado', done: s => (s.mem['keys.bestLines'] ?? 0) >= 3 },
  { id: 'possum', text: 'Encontrá a la zarigüeya de noche en Rescue Run', done: s => s.dex.possum > 0 },
  { id: 'equip5', text: 'Inspeccioná 5 ítems de mi inventario', done: s => s.seen.equip.length >= 5 },
  { id: 'bug150', text: 'Conseguí 150 puntos en Bug Hunt', done: s => (s.games.bug?.best ?? 0) >= 150 },
  { id: 'memo14', text: 'Completá el Memotest en 14 movimientos o menos', done: s => s.stats.bestMoves > 0 && s.stats.bestMoves <= 14 },
  { id: 'memories', text: 'Mirá todos los recuerdos del CRT', done: s => s.seen.memories.length >= MEMORY_COUNT },
  { id: 'vet6', text: 'Atendé bien 6 casos en el Triaje veterinario', done: s => (s.mem['vet.bestCorrect'] ?? 0) >= 6 },
  { id: 'dex', text: 'Completá la Rescue Dex con gato, perro, zarigüeya y pájaro', done: s => DEX_IDS.every(k => s.dex[k] > 0) },
  { id: 'compat', text: 'Descubrí qué tipo de geek sos', done: s => (s.games.compat?.plays ?? 0) > 0 },
  { id: 'quiz5', text: 'Acertá 5 frases en ¿De dónde es la frase?', done: s => (s.mem['quiz.bestCorrect'] ?? 0) >= 5 },
  { id: 'pixel80', text: 'Pintá un sprite con 80% de precisión en Pixel Forge', done: s => (s.mem['pixel.best'] ?? 0) >= 80 },
  { id: 'endings4', text: 'Descubrí 4 finales en las aventuras de texto', done: s => Object.keys(s.mem).filter(k => k.startsWith('adv.end_')).length >= 4 },
  { id: 'pipe3', text: 'Conectá los 3 pipelines de Data Pipeline', done: s => (s.mem['pipe.bestSolved'] ?? 0) >= 3 },
  { id: 'combo30', text: 'Conseguí un combo de 30 en Ritmo', done: s => (s.mem['rhythm.bestCombo'] ?? 0) >= 30 },
  { id: 'boss3', text: 'Derrotá a 3 bosses en Boss Battle', done: s => s.seen.bosses.length >= 3 },
  { id: 'lore30', text: 'Juntá 30 cartas en el álbum de Dev Lore', done: s => s.seen.lore.length >= 30 },
  { id: 'quests10', text: 'Leé 10 side quests', done: s => s.seen.quests.length >= 10 },
  { id: 'inspectall', text: 'Inspeccioná todos los objetos del cuarto', done: s => STORY_IDS.every(id => s.found.includes(id)) },
  { id: 'allgames', text: 'Jugá todos los juegos del Arcade', done: s => (Object.keys(GAMES) as GameId[]).every(g => (s.games[g]?.plays ?? 0) > 0) },
];
let MEMORY_COUNT = 4;
type JournalTab = 'sheet' | 'quests' | 'memories' | 'rescue' | 'bosses' | 'lore' | 'secrets' | 'bag';
const JOURNAL_LABELS: Record<JournalTab, string> = { sheet: 'Ficha', quests: 'Quests', memories: 'Recuerdos', rescue: 'Rescue Dex', bosses: 'Bosses', lore: 'Dev Lore', secrets: 'Secretos', bag: 'Mochila' };
/** Easter eggs del about original, adaptados al cuarto. */
const SECRETS: { id: string; title: string; text: string; hint: string }[] = [
  { id: 'retro', title: 'Modo retro', text: 'Scanlines, mood y decisiones estéticas cuestionables. Repetí el código para apagarlo.', hint: 'Un código que cualquier gamer de los 90 se sabe de memoria.' },
  { id: 'why', title: 'Pregunta existencial', text: 'No hay respuesta final, pero hay cafecito y seguimos.', hint: 'Una pregunta de tres letras, en inglés, escrita en cualquier lado.' },
  { id: 'marcopolo', title: '¡Marco Polo!', text: 'Todos los objetos del cuarto se revelaron por un momento.', hint: 'Un juego de pileta. Alguien grita un nombre y el otro responde.' },
  { id: 'cat', title: 'Gato Bugueado', text: 'No se puede desequipar.', hint: 'Hay un gato que no se cansa de que lo molesten.' },
  { id: 'pet', title: 'Headpats', text: 'El avatar recibió cariño. Buff de calidez permanente.', hint: 'El avatar también necesita cariño. Mucho cariño.' },
  { id: 'quiet', title: 'Quiet Hours', text: 'La habitación bajó el volumen mientras no estabas. Cuando volviste, todo seguía en su lugar.', hint: 'Dejá el cuarto tranquilo un buen rato.' },
];
const LORE_DESC: Record<string, string> = {
  'Start and learning': 'Origen, aprendizaje, herramientas y primeros pasos.',
  Debugging: 'Supuestos falsos, bugs raros, sustos en producción y arreglos malditos.',
  'Data and optimization': 'Consultas, reportes, rendimiento y decisiones con menos ruido.',
  'Architecture and refactor': 'Estructura, trade-offs, deuda técnica y decisiones de rehacer.',
  'Delivery and focus': 'Plazos, ritmo, presión, flow y terminar la partida.',
  Persistence: 'Reintentos, aguante emocional y no hacer rage-quit.',
  'Team and clients': 'Comunicación, conflictos, empatía y el lado humano del software.',
  'Automation and tooling': 'Scripts, flujos de trabajo y pequeñas mejoras de calidad de vida.',
  'Anime and narrative': 'Historias, arcos y referencias con energía de desarrollo de personaje.',
  'Culture pop': 'Películas, memes y referencias que de algún modo explican el trabajo.',
};
const LORE_CATS: Record<string, string> = {
  'Start and learning': 'Inicio y aprendizaje', 'Anime and narrative': 'Anime y narrativa', 'Architecture and refactor': 'Arquitectura y refactor',
  'Automation and tooling': 'Automatización y herramientas', 'Culture pop': 'Cultura pop', 'Data and optimization': 'Datos y optimización',
  Debugging: 'Debugging', 'Delivery and focus': 'Entregas y foco', Persistence: 'Persistencia', 'Team and clients': 'Equipo y clientes',
};
const DEX_IDS = ['cat', 'dog', 'possum', 'bird'] as const;
const DEX_SPRITES = { cat: CAT_ORANGE, dog: DOG, possum: POSSUM, bird: BIRD };
/** Notas de campo del Rescue Log: se desbloquean con hitos de la Rescue Dex. */
const NOTE_UNLOCKS: { need: string; done: (d: State['dex']) => boolean }[] = [
  { need: 'Rescatá 10 gatos en total.', done: d => d.cat >= 10 },
  { need: 'Rescatá 30 gatos en total.', done: d => d.cat >= 30 },
  { need: 'Encontrá a la zarigüeya.', done: d => d.possum > 0 },
];
/** Mochila: cada ítem sale de un juego y ayuda un poco en otro. Ninguno hace falta para terminar nada. */
type ItemDef = { id: string; name: string; sprite: Sprite; from: GameId; to: GameId; need: string; fx: string; intro: string; got: (s: State) => boolean };
const ITEMS: ItemDef[] = [
  { id: 'coffee', name: 'Café doble', sprite: ICON_CUP, from: 'pipe', to: 'bug', need: 'Completá los 3 niveles de Data Pipeline.',
    fx: 'Bug Hunt dura 5 segundos más.', intro: 'Esta partida dura 35 segundos en vez de 30.', got: s => (s.mem['pipe.bestSolved'] ?? 0) >= 3 },
  { id: 'duck', name: 'Patito de goma', sprite: ITEM_DUCK, from: 'bug', to: 'pipe', need: 'Conseguí 150 puntos en Bug Hunt.',
    fx: 'En Data Pipeline, una vez por nivel, te marca una pieza mal girada.', intro: 'Una vez por nivel podés pedirle al patito que te marque una pieza mal girada.', got: s => (s.games.bug?.best ?? 0) >= 150 },
  { id: 'treats', name: 'Bolsa de premios', sprite: ITEM_TREATS, from: 'rescue', to: 'feed', need: 'Rescatá 8 animales en una partida de Rescue Run.',
    fx: 'En Hora de comer los gatos tienen un 20% más de paciencia.', intro: 'Los gatos tienen un 20% más de paciencia.', got: s => s.stats.bestRescued >= 8 },
  { id: 'wand', name: 'Varita con plumas', sprite: ITEM_WAND, from: 'feed', to: 'rescue', need: 'Alimentá 15 gatos en una partida de Hora de comer.',
    fx: 'En Rescue Run los asustadizos no se escapan aunque llegues corriendo.', intro: 'Los asustadizos no se escapan aunque llegues corriendo.', got: s => (s.mem['feed.bestFed'] ?? 0) >= 15 },
  { id: 'kit', name: 'Botiquín', sprite: ITEM_KIT, from: 'vet', to: 'boss', need: 'Atendé bien los 8 casos del Triaje veterinario.',
    fx: 'En Boss Battle empezás con 5 HP más.', intro: 'Empezás el combate con 5 HP más.', got: s => (s.mem['vet.bestCorrect'] ?? 0) >= 8 },
  { id: 'bookmark', name: 'Marcapáginas', sprite: ITEM_BOOKMARK, from: 'quiz', to: 'memo', need: 'Acertá 7 frases en ¿De dónde es la frase?',
    fx: 'En el Memotest ves todas las cartas un segundo al empezar.', intro: 'Al empezar ves todas las cartas durante un segundo.', got: s => (s.mem['quiz.bestCorrect'] ?? 0) >= 7 },
];
const MISSION_XP = 30;
const QUEST_XP = 5;
const STORY_XP = 15;
const FIRST_PLAY_XP = 20;

/* ══════════════ Utilidades ══════════════ */

const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document) => root.querySelector<T>(sel);
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c] as string));
const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
const track = (name: string, props: Record<string, unknown> = {}) => (window as unknown as { osbgxTrack?: (n: string, p: object) => void }).osbgxTrack?.(`about_${name}`, props);

function loadState(): State {
  const base = freshState();
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      return { ...base, ...saved, mem: { ...(saved.mem ?? {}) }, dex: { ...base.dex, ...(saved.dex ?? {}) }, stats: { ...base.stats, ...(saved.stats ?? {}) }, seen: { ...emptySeen(), ...(saved.seen ?? {}) } };
    }
  } catch { /* modo privado */ }
  return base;
}

/** Elige un índice priorizando lo que todavía no se vio. */
function pickUnseen(total: number, seen: number[]) {
  const pending = Array.from({ length: total }, (_, i) => i).filter(i => !seen.includes(i));
  const pool = pending.length ? pending : Array.from({ length: total }, (_, i) => i);
  return pool[Math.floor(Math.random() * pool.length)];
}
const markSeen = (list: number[], i: number) => { if (!list.includes(i)) list.push(i); };

/* ══════════════ Página ══════════════ */

document.addEventListener('astro:page-load', () => {
  const found = $<HTMLElement>('[data-an]');
  if (!found || found.dataset.ready) return;
  // Copia ya no nula: las funciones declaradas más abajo no heredan el estrechamiento del if.
  const root: HTMLElement = found;
  root.dataset.ready = '1';

  const data: AboutNuevoData = JSON.parse(($('#an-data') as HTMLScriptElement).textContent || '{}');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sound = createSoundEngine();
  let state = loadState();
  MEMORY_COUNT = data.memories.length;

  const save = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch { /* ignore */ } };
  const levelOf = (xp: number) => LEVELS.reduce((lvl, l, i) => (xp >= l.xp ? i + 1 : lvl), 1);
  const sfx = {
    select: () => { if (!state.muted) sound.sfxSelect(); },
    open: () => { if (!state.muted) sound.sfxOpen('room'); },
    close: () => { if (!state.muted) sound.sfxClose(); },
  };

  /* ── Avatar reactivo ── */
  const avatarImg = $<HTMLImageElement>('[data-an-avatar-img]');
  const bubble = $('[data-an-bubble]');
  const frames = data.frames;
  let reactTimer = 0;
  let expressionIndex = 0;
  const EXPRESSIONS = ['happy', 'wink', 'kawaii', 'detective', 'determined', 'eureka'];

  function react(frame: keyof typeof frames, ms = 1400) {
    if (!avatarImg || !frames[frame]) return;
    window.clearTimeout(reactTimer);
    avatarImg.src = frames[frame];
    reactTimer = window.setTimeout(() => { avatarImg.src = frames.base; }, ms);
  }
  function say(text: string) {
    if (bubble) bubble.textContent = text;
  }
  // Parpadeo ocasional
  const blinkLoop = () => {
    if (!avatarImg || reduceMotion) return;
    const seq = [frames.blink1, frames.blink2, frames.blink3, frames.blink2, frames.base];
    let i = 0;
    const next = () => {
      if (avatarImg.src.endsWith(frames.base) || i > 0) {
        avatarImg.src = seq[i];
        i += 1;
        if (i < seq.length) window.setTimeout(next, 60);
      }
    };
    next();
    window.setTimeout(blinkLoop, 3500 + Math.random() * 5000);
  };
  window.setTimeout(blinkLoop, 3000);

  $('[data-an-avatar]')?.addEventListener('click', () => {
    state.mem.pets = (state.mem.pets ?? 0) + 1;
    if (state.mem.pets >= 5 && unlockSecret('pet')) return;
    save();
    if (levelOf(state.xp) >= 4) {
      expressionIndex = (expressionIndex + 1) % EXPRESSIONS.length;
      react(EXPRESSIONS[expressionIndex], 2200);
      sfx.select();
    } else {
      react('wink');
      say('Todavía no tengo muchas caras para mostrarte. Subí al nivel 4 y vas a ver.');
    }
  });

  const dialog = $<HTMLDialogElement>('[data-an-dialog]');

  /* ── Avisos (toasts) ── */
  const toastBox = $('[data-an-toasts]');
  function toast(title: string, text = '') {
    if (!toastBox) return;
    // Con un diálogo abierto, los avisos viven dentro de él para quedar por encima del fondo.
    const host = dialog?.open ? dialog : root;
    if (toastBox.parentElement !== host) host.appendChild(toastBox);
    const el = document.createElement('div');
    el.className = 'an-toast';
    el.innerHTML = `<strong>${esc(title)}</strong>${text ? `<span>${esc(text)}</span>` : ''}`;
    toastBox.appendChild(el);
    window.setTimeout(() => el.classList.add('is-out'), 2600);
    window.setTimeout(() => el.remove(), 3100);
  }

  /* ── XP, niveles y misiones ── */
  function addXp(amount: number, reason: string) {
    if (amount <= 0) return;
    const before = levelOf(state.xp);
    state.xp += amount;
    const after = levelOf(state.xp);
    toast(`+${amount} XP`, reason);
    if (after > before) {
      const lvl = LEVELS[after - 1];
      window.setTimeout(() => {
        toast(`¡Nivel ${after}: ${lvl.name}!`, lvl.reward);
        react('eureka', 2000);
        say(`Subiste a ${lvl.name}. ${lvl.reward}`);
        sfx.open();
      }, 500);
    }
    checkMissions();
    save();
    render();
  }

  function checkMissions() {
    let changed = true;
    while (changed) {
      changed = false;
      const level = levelOf(state.xp);
      for (const m of activeMissions()) {
        if (m.done(state, level)) {
          state.missions.push(m.id);
          toast('Misión cumplida', `${m.text} · +${MISSION_XP} XP`);
          state.xp += MISSION_XP;
          changed = true;
        }
      }
    }
  }
  const activeMissions = () => MISSIONS.filter(m => !state.missions.includes(m.id)).slice(0, 3);

  /* ── Easter eggs ── */
  function unlockSecret(id: string) {
    if (state.secrets.includes(id)) return false;
    const sec = SECRETS.find(x => x.id === id);
    if (!sec) return false;
    state.secrets.push(id);
    toast('Secreto encontrado', sec.title);
    say(`${sec.title}. ${sec.text}`);
    react('wink', 2000);
    track('secret', { id });
    sfx.open();
    checkMissions();
    save();
    render();
    return true;
  }

  /* ── Mochila ── */
  /** Entrega los ítems cuya meta ya se cumplió. Si no había nada equipado, equipa el primero nuevo. */
  function awardItems() {
    const fresh = ITEMS.filter(it => !state.items.includes(it.id) && it.got(state));
    fresh.forEach(it => state.items.push(it.id));
    if (fresh.length && !state.equipped) state.equipped = fresh[0].id;
    return fresh;
  }
  const itemFor = (game: GameId) => ITEMS.find(it => it.to === game);
  const itemImg = (it: ItemDef, size = 40) => `<img src="${spriteURL(it.sprite, 4)}" alt="" width="${size}" height="${size}" style="object-fit:contain;image-rendering:pixelated" />`;
  /** Línea de la pantalla de inicio de un juego cuando el visitante tiene el ítem que lo ayuda. */
  function itemIntroHtml(id: GameId) {
    const it = itemFor(id);
    if (!it || !state.items.includes(it.id)) return '';
    return state.equipped === it.id
      ? `<p class="an-best an-item-line">${itemImg(it, 24)} Llevás <strong>${esc(it.name)}</strong>. ${esc(it.intro)} <button type="button" class="an-btn an-btn-sm" data-an-item-off="${id}">Quitar</button></p>`
      : `<p class="an-best an-item-line">${itemImg(it, 24)} Tenés <strong>${esc(it.name)}</strong> en la Mochila. ${esc(it.intro)} <button type="button" class="an-btn an-btn-sm" data-an-item-on="${it.id}" data-an-item-game="${id}">Equipar</button></p>`;
  }

  /* ── Progreso total (el final secreto pide el 100%) ── */
  function journalCounts(): Record<JournalTab, [number, number]> {
    return {
      sheet: [state.found.includes('chair') ? 1 : 0, 1],
      quests: [state.seen.quests.length, data.quests.length],
      memories: [state.seen.memories.length, data.memories.length],
      rescue: [DEX_IDS.filter(k => state.dex[k] > 0).length + NOTE_UNLOCKS.filter(n => n.done(state.dex)).length + state.seen.facts.length, DEX_IDS.length + NOTE_UNLOCKS.length + data.rescueFacts.length],
      bosses: [state.seen.bosses.length, data.bosses.length],
      lore: [state.seen.lore.length, data.lore.length],
      secrets: [state.secrets.length, SECRETS.length],
      bag: [state.items.length, ITEMS.length],
    };
  }
  function completion() {
    const gameIds = Object.keys(GAMES) as GameId[];
    const parts: [string, number, number][] = [
      ['Objetos con historia del cuarto', state.found.length, STORY_IDS.length],
      ['Juegos del Arcade jugados', gameIds.filter(g => (state.games[g]?.plays ?? 0) > 0).length, gameIds.length],
      ['Misiones', state.missions.length, MISSIONS.length],
      // La Mochila es opcional: no cuenta para el final secreto.
      ...Object.entries(journalCounts()).filter(([k]) => k !== 'bag').map(([k, [n, m]]) => (k === 'lore'
        ? ['Diario · Dev Lore (la mitad del álbum)', n, Math.ceil(m / 2)]
        : [`Diario · ${JOURNAL_LABELS[k as JournalTab]}`, n, m]) as [string, number, number]),
    ];
    const done = parts.reduce((a, [, n, m]) => a + Math.min(n, m), 0);
    const total = parts.reduce((a, [, , m]) => a + m, 0);
    return { parts, done, total, pct: Math.floor((done / total) * 100), complete: done >= total };
  }

  /* ── Render del panel del jugador ── */
  function render() {
    const level = levelOf(state.xp);
    const cur = LEVELS[level - 1];
    const next = LEVELS[level];
    const pct = next ? Math.round(((state.xp - cur.xp) / (next.xp - cur.xp)) * 100) : 100;
    const set = (sel: string, text: string) => { const el = $(sel, root); if (el) el.textContent = text; };
    set('[data-an-level]', `Nivel ${level} · ${cur.name}`);
    set('[data-an-xp]', next ? `${state.xp} / ${next.xp} XP` : `${state.xp} XP · nivel máximo`);
    set('[data-an-next]', next ? `Próximo: ${next.reward}` : '¡Completaste el save file!');
    $<HTMLElement>('[data-an-xpfill]', root)?.style.setProperty('width', `${Math.min(100, pct)}%`);
    $('[data-an-xpbar]', root)?.setAttribute('aria-valuenow', String(Math.min(100, pct)));

    const list = $('[data-an-missions]', root);
    if (list) {
      const act = activeMissions();
      list.innerHTML = act.length
        ? act.map(m => `<li>${esc(m.text)} <em>+${MISSION_XP} XP</em></li>`).join('')
        : '<li class="is-done">Todas las misiones cumplidas. Sos oficialmente co-op.</li>';
    }
    set('[data-an-missions-count]', `${state.missions.length}/${MISSIONS.length}`);
    set('[data-an-found]', `${state.found.length}/${STORY_IDS.length}`);

    root.querySelectorAll<HTMLElement>('[data-an-object]').forEach(el => {
      el.classList.toggle('is-found', state.found.includes(el.dataset.anObject || ''));
    });
    OBJECTS.filter(o => o.game).forEach(o => root.querySelectorAll<HTMLElement>(`[data-an-object="${o.id}"]`)
      .forEach(el => el.classList.toggle('is-locked', level < GAMES[o.game as GameId].level)));

    const nightBtn = $<HTMLButtonElement>('[data-an-night]', root);
    if (nightBtn) {
      nightBtn.hidden = level < 3;
      nightBtn.setAttribute('aria-pressed', String(state.night));
    }
    root.classList.toggle('is-night', state.night && level >= 3);
    document.documentElement.classList.toggle('an-retro', state.retro);
    OBJECTS.filter(o => o.game).forEach(o => root.querySelectorAll<HTMLElement>(`[data-an-object="${o.id}"]`)
      .forEach(el => el.classList.toggle('is-played', (state.games[o.game as GameId]?.plays ?? 0) > 0)));
    const secret = $<HTMLButtonElement>('[data-an-secret]', root);
    if (secret) {
      const c = completion();
      secret.hidden = false;
      secret.classList.toggle('is-locked', !c.complete);
      secret.textContent = c.complete ? '★ Final secreto' : `🔒 Final secreto · ${c.pct}%`;
    }
    const mute = $<HTMLButtonElement>('[data-an-mute]', root);
    if (mute) { mute.setAttribute('aria-pressed', String(state.muted)); mute.textContent = state.muted ? '🔇 Sonido' : '🔊 Sonido'; }
  }

  /* ── Diálogo genérico ── */
  const dialogBody = $('[data-an-dialog-body]');
  const dialogTitle = $('[data-an-dialog-title]');
  const dialogHud = $('[data-an-dialog-hud]');
  let stopGame: (() => void) | null = null;

  function openDialog(title: string, html: string, wide = false) {
    if (!dialog || !dialogBody || !dialogTitle) return;
    stopGame?.();
    stopGame = null;
    dialogTitle.textContent = title;
    if (dialogHud) dialogHud.textContent = '';
    dialogBody.innerHTML = html;
    dialog.classList.toggle('is-wide', wide);
    if (!dialog.open) dialog.showModal();
    sfx.open();
  }
  dialog?.addEventListener('close', () => {
    // Si el juego ya tenía un resultado (p. ej. un final de la aventura) y se cerró sin «Terminar», se registra igual.
    if (pendingResult) finishGame(pendingResult.id, pendingResult.result);
    else { stopGame?.(); stopGame = null; }
    sfx.close();
  });
  dialog?.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  $('[data-an-dialog-close]')?.addEventListener('click', () => dialog?.close());

  /* ── Objetos del cuarto (historias) ── */
  const STORY_ART: Record<StoryId, () => string> = {
    crt: () => '',
    cat: () => spriteURL(CAT_ORANGE, 8),
    laptop: () => '',
    chair: () => '',
    tower: () => spriteURL(ICON_GAMEPAD, 8),
  };

  function memoryHtml(m: AboutNuevoData['memories'][number]) {
    return `<p class="an-quest-sub">${esc(m.subtitle)}</p>${paras(m.text)}
      ${m.fragments.length ? `<div class="an-frags"><p class="an-reveal-title">Archivos del checkpoint</p>${m.fragments.map(f => `<details class="an-frag"><summary>${esc(f.label)}</summary><p>${esc(f.text)}</p></details>`).join('')}</div>` : ''}
      <p class="an-mem-reward">${esc(m.reward)}</p>`;
  }

  function storyCard(id: StoryId) {
    switch (id) {
      case 'crt': {
        const i = pickUnseen(data.memories.length, state.seen.memories);
        markSeen(state.seen.memories, i);
        const m = data.memories[i];
        return { title: `Recuerdo · ${m.title}`, html: `<figure class="an-crt"><div class="an-crt-screen"><img src="${m.image}" alt="" width="128" height="128" /></div><figcaption><span aria-hidden="true"></span>${esc(m.tag)}</figcaption></figure>${memoryHtml(m)}<p class="an-card-hint">Recuerdo ${state.seen.memories.length} de ${data.memories.length}. Tocá el CRT de nuevo para ver otro.</p>`, frame: 'eureka' };
      }
      case 'cat': {
        state.mem.catTaps = (state.mem.catTaps ?? 0) + 1;
        if (state.mem.catTaps >= 5) window.setTimeout(() => unlockSecret('cat'), 300);
        const fi = pickUnseen(data.rescueFacts.length, state.seen.facts);
        markSeen(state.seen.facts, fi);
        const f = data.rescueFacts[fi];
        return { title: 'La guild de rescate', html: `<p>${esc(f)}</p><p class="an-card-hint">¿Querés ayudar a rescatarlos? Jugá Rescue Run en la cama de los gatos.</p>`, frame: 'happy' };
      }
      case 'laptop':
      case 'chair':
        return { title: '', html: '', frame: 'determined' };
      case 'tower':
        return { title: 'Modo trabajo', html: `<p>Acá el hobby se vuelve trabajo, con integraciones de datos, reportes, automatizaciones y sitios web para clientes reales. Las mismas ganas de entender cómo funcionan las cosas, pero con entregas y fechas.</p><p class="an-end-actions"><a class="an-btn an-btn-primary" href="${data.projectsUrl}">Ver proyectos</a><a class="an-btn" href="${data.contactUrl}">Contactar</a></p>`, frame: 'detective' };
    }
  }

  function openStory(id: StoryId) {
    if (id === 'laptop') openQuestBoard();
    else if (id === 'chair') openSheet();
    else {
      const card = storyCard(id);
      const art = STORY_ART[id]();
      openDialog(card.title, `<div class="an-card">${art ? `<img class="an-card-art" src="${art}" alt="" width="80" height="80" />` : ''}<div>${card.html}</div></div>`);
      react(card.frame);
    }
    save();
    if (!state.found.includes(id)) {
      state.found.push(id);
      addXp(STORY_XP, 'Objeto del cuarto descubierto');
      say(state.found.length === STORY_IDS.length ? '¡Encontraste todos los objetos del cuarto! Ahora sí me conocés un poco.' : `Objeto ${state.found.length} de ${STORY_IDS.length}. Seguí buscando.`);
    }
  }

  /* ── Álbum de Dev Lore ── */
  function unlockLore(index: number) {
    if (index < 0 || state.seen.lore.includes(index)) return false;
    state.seen.lore.push(index);
    save();
    return true;
  }
  /** Carta de una categoría, priorizando las que faltan; la agrega al álbum. */
  function loreCard(category: string) {
    const pool = data.lore.map((l, i) => ({ l, i })).filter(x => x.l.category === category);
    const fresh = pool.filter(x => !state.seen.lore.includes(x.i));
    const pickd = (fresh.length ? fresh : pool)[Math.floor(Math.random() * (fresh.length || pool.length))];
    const isNew = unlockLore(pickd.i);
    return `<p class="an-reveal-title">${isNew ? '★ Carta nueva para el álbum' : 'Carta del álbum'} · ${esc(pickd.l.source)}</p><blockquote>“${esc(pickd.l.quote)}”</blockquote><p>${esc(pickd.l.description)}</p>`;
  }

  /* ── Juegos ── */
  function gameIntro(id: GameId) {
    const g = GAMES[id];
    const level = levelOf(state.xp);
    const best = state.games[id]?.best ?? 0;
    if (level < g.level) {
      openDialog(g.title, `<div class="an-game-intro"><p class="an-lock">🔒 Se desbloquea en el nivel ${g.level} (${LEVELS[g.level - 1].name}).</p><p>Ganá XP explorando el cuarto y jugando los otros juegos.</p><button type="button" class="an-btn" data-an-arcade-open>Ver Arcade</button></div>`);
      return;
    }
    openDialog(g.title, `
      <div class="an-game-intro">
        <p>${esc(g.how)}</p>
        <p class="an-best">Tu récord: <strong>${best}</strong> pts${state.games[id] ? '' : ' · Primera partida: +' + FIRST_PLAY_XP + ' XP'}</p>
        ${itemIntroHtml(id)}
        ${id === 'rhythm' && state.muted
          ? '<p class="an-lock">🔇 El sonido está apagado y este juego va con música.</p><p class="an-end-actions"><button type="button" class="an-btn an-btn-primary" data-an-play="rhythm" data-an-unmute>🔊 Activar sonido y jugar</button><button type="button" class="an-btn" data-an-play="rhythm">Jugar sin sonido</button></p>'
          : `<button type="button" class="an-btn an-btn-primary" data-an-play="${id}">▶ Jugar</button>`}
      </div>`, true);
  }

  let pendingResult: { id: GameId; result: GameResult } | null = null;

  async function playGame(id: GameId) {
    const g = GAMES[id];
    if (!dialogBody) return;
    dialogBody.innerHTML = '<p class="an-loading">Cargando…</p>';
    pendingResult = null;
    track('game_start', { game: id });
    const mod = await g.loader();
    dialogBody.innerHTML = '<div class="an-game-stage" data-an-stage></div>';
    const stage = $<HTMLElement>('[data-an-stage]', dialogBody) as HTMLElement;
    say(`¡${g.title}! Mostrame lo que sabés.`);
    react('determined');
    const api: GameApi = {
      root: stage,
      reduceMotion,
      data,
      sfx: {
        hit: () => { if (!state.muted) sound.sfxSelect(); },
        miss: () => { if (!state.muted) sound.sfxClose(); },
        win: () => { if (!state.muted) sound.sfxOpen('rescue'); },
      },
      setHud: text => { if (dialogHud) dialogHud.textContent = text; },
      end: result => finishGame(id, result),
      progress: result => { pendingResult = { id, result }; },
      muted: state.muted,
      perk: !!state.equipped && itemFor(id)?.id === state.equipped,
      unlockLore,
      loreSeen: () => [...state.seen.lore],
      bossesSeen: () => [...state.seen.bosses],
      memory: {
        get: key => state.mem[`${id}.${key}`] ?? 0,
        set: (key, value) => { state.mem[`${id}.${key}`] = value; save(); },
      },
    };
    stopGame = mod.start(api);
  }

  function finishGame(id: GameId, result: GameResult) {
    pendingResult = null;
    // Al terminar, el juego suelta sus teclas: si no, Rescue Run seguía comiéndose W A S D
    // y Hora de comer Q W E R en los juegos siguientes.
    const cleanup = stopGame;
    stopGame = null;
    cleanup?.();
    const g = GAMES[id];
    track('game_end', { game: id, score: result.score });
    const prev = state.games[id];
    const first = !prev;
    const oldBest = prev?.best ?? 0;
    const record = result.score > oldBest;
    state.games[id] = { plays: (prev?.plays ?? 0) + 1, best: Math.max(oldBest, result.score) };
    const newDex: string[] = [];
    const notesBefore = NOTE_UNLOCKS.filter(n => n.done(state.dex)).length;
    if (id === 'rescue') {
      state.stats.bestRescued = Math.max(state.stats.bestRescued, result.stats.rescued ?? 0);
      const got = { cat: result.stats.cats ?? 0, dog: result.stats.dogs ?? 0, possum: result.stats.possums ?? 0, bird: result.stats.birds ?? 0 };
      DEX_IDS.forEach(k => { if (got[k] && !state.dex[k]) newDex.push(k); state.dex[k] += got[k]; });
    }
    const keepBest = (key: string, v = 0) => { state.mem[key] = Math.max(state.mem[key] ?? 0, v); };
    if (id === 'feed') keepBest('feed.bestFed', result.stats.fed);
    if (id === 'keys') keepBest('keys.bestLines', result.stats.lines);
    if (id === 'vet') keepBest('vet.bestCorrect', result.stats.correct);
    if (id === 'quiz') keepBest('quiz.bestCorrect', result.stats.correct);
    if (id === 'pixel') keepBest('pixel.best', result.stats.best);
    if (id === 'pipe') keepBest('pipe.bestSolved', result.stats.solved);
    if (id === 'rhythm') keepBest('rhythm.bestCombo', result.stats.maxCombo);
    if (id === 'boss' && result.stats.won) markSeen(state.seen.bosses, result.stats.boss);
    if (id === 'memo') data.memo.forEach(m => unlockLore(m.lore));
    if (id === 'memo' && result.stats.moves) state.stats.bestMoves = state.stats.bestMoves ? Math.min(state.stats.bestMoves, result.stats.moves) : result.stats.moves;
    const newItems = awardItems();
    const gained = (first ? FIRST_PLAY_XP : 0) + Math.max(0, g.maxXp(result.score) - g.maxXp(oldBest));

    let revealHtml = '';
    if (id === 'bug') {
      revealHtml = loreCard('Debugging');
    } else if (id === 'rescue') {
      const notesNow = NOTE_UNLOCKS.filter(n => n.done(state.dex)).length;
      if (newDex.length) {
        revealHtml = `<p class="an-reveal-title">¡Nueva entrada en la Rescue Dex!</p>${newDex.map(k => {
          const d = data.rescue.dex.find(x => x.id === k);
          return d ? `<div class="an-dex-new"><img src="${spriteURL(DEX_SPRITES[k as keyof typeof DEX_SPRITES], 6)}" alt="" width="72" height="48" /><div><strong>${esc(d.name)}</strong><p>${esc(d.notes)}</p></div></div>` : '';
        }).join('')}`;
      } else if (notesNow > notesBefore) {
        const n = data.rescue.notes[notesNow - 1];
        revealHtml = `<p class="an-reveal-title">Nota de campo desbloqueada · ${esc(n.title)}</p>${n.text.map(t => `<p>${esc(t)}</p>`).join('')}`;
      } else {
        revealHtml = `<p class="an-reveal-title">Dato real de la guild</p><p>${esc(pick(data.rescueFacts))}</p>`;
      }
    } else if (id === 'feed') {
      revealHtml = `<p class="an-reveal-title">Así es la rutina de cuidado de verdad</p><ol class="an-route">${data.rescue.careRoute.map(r => `<li>${esc(r)}</li>`).join('')}</ol><p>Con 17 gatos y 2 perros, la hora de comer es literalmente así, cada uno con su plato, su comida y alguno con su medicación.</p>`;
    } else if (id === 'keys') {
      revealHtml = loreCard('Delivery and focus');
    } else if (id === 'quiz') {
      revealHtml = `<p class="an-reveal-title">Álbum de Dev Lore</p><p>Tenés ${state.seen.lore.length} de ${data.lore.length} cartas. Miralas en el Diario, pestaña Dev Lore.</p>`;
    } else if (id === 'pipe') {
      revealHtml = `<p class="an-reveal-title">Lo que hago de verdad</p><p>Esto es, en versión juego, lo que hago como ingeniero de datos. Conectar fuentes, limpiar lo que llega y que la información termine en un dashboard que alguien pueda usar.</p><p>Tenés ${state.seen.lore.length} de ${data.lore.length} cartas de Dev Lore.</p>`;
    } else if (id === 'rhythm') {
      revealHtml = `<p class="an-reveal-title">Modo Levan Polkka</p><p>Mi playlist es 50% OST que te deja triste pero en paz y 50% vocaloid a volumen cuestionable. La melodía de este juego es original, compuesta para el cuarto con aire de RPG de 8 bits.</p><p><a href="https://www.youtube.com/watch?v=k3KAYAgfSuM" target="_blank" rel="noopener noreferrer">Escuchar Levan Polkka ↗</a></p>`;
    } else if (id === 'boss') {
      const b = data.bosses[result.stats.boss ?? 0];
      revealHtml = result.stats.won
        ? `<p class="an-reveal-title">Historia desbloqueada · ${esc(b.name)}</p><p>${esc(b.desc)}</p><p class="an-card-sub">Recompensa: ${esc(b.reward)}</p>`
        : `<p class="an-reveal-title">Pista</p><p>Usá el Rubber Duck para descubrir su debilidad y guardá el Fragmento de Tranquilidad para cuando estés bajo de HP.</p>`;
    } else if (id === 'adv') {
      revealHtml = `<p class="an-reveal-title">Side quests</p><p>Estas aventuras salen de mi tablero de quests (está en la notebook). Ahí está el resto de las historias, completas.</p>`;
    } else if (id === 'compat') {
      revealHtml = `<p class="an-reveal-title">¿Armamos party?</p><p>Si buscás a alguien para un proyecto de datos, automatización o web, <a href="${data.contactUrl}">escribime</a>.</p>`;
    } else if (id === 'pixel') {
      const b = data.bosses.find(x => /Sprite/.test(x.name)) ?? data.bosses[0];
      revealHtml = `<p class="an-reveal-title">Boss relacionado · ${esc(b.name)}</p><p>${esc(b.desc)}</p>`;
    } else if (id === 'vet') {
      revealHtml = `<p class="an-reveal-title">Lo difícil y lo lindo</p>${data.rescue.hardPart.map(t => `<p>${esc(t)}</p>`).join('')}<p class="an-card-quote">${esc(data.rescue.shiny)}</p>`;
    } else {
      revealHtml = `<p class="an-reveal-title">Cosas que me gustan</p><p>${data.memo.map(m => esc(m.source)).join(' · ')}</p>`;
    }

    if (dialogBody) {
      dialogBody.innerHTML = `
        <div class="an-game-end">
          <p class="an-end-score">${result.score} <small>pts</small></p>
          <p class="an-end-summary">${esc(result.summary)}</p>
          <p class="an-end-best">${record ? '★ ¡Nuevo récord!' : `Récord: ${state.games[id]?.best} pts`}${gained ? ` · +${gained} XP` : ''}</p>
          ${newItems.map(it => `<div class="an-reveal an-item-new">${itemImg(it, 48)}<div><p class="an-reveal-title">Ítem nuevo para la Mochila · ${esc(it.name)}</p><p>${esc(it.fx)}${state.equipped === it.id ? ' Ya lo llevás equipado.' : ' Equipalo desde el Diario, pestaña Mochila.'}</p></div></div>`).join('')}
          <div class="an-reveal">${revealHtml}</div>
          <div class="an-end-actions">
            <button type="button" class="an-btn an-btn-primary" data-an-play="${id}">↻ Jugar de nuevo</button>
            <button type="button" class="an-btn" data-an-arcade-open>Arcade</button>
            <button type="button" class="an-btn" data-an-dialog-close-inline>Volver al cuarto</button>
          </div>
        </div>`;
    }
    if (dialogHud) dialogHud.textContent = '';
    react(record ? 'eureka' : 'happy', 2000);
    say(record ? `¡Nuevo récord en ${g.title}! ${result.score} puntos.` : `${result.score} puntos en ${g.title}. ¿Revancha?`);
    newItems.forEach(it => toast('Ítem nuevo', `${it.name} · ${GAMES[it.to].title}`));
    if (gained) addXp(gained, `${g.title}${record ? ' · récord' : ''}`);
    else { checkMissions(); save(); render(); }
  }

  /* ── Texto en párrafos ── */
  const paras = (text: string) => text.split(/\n\n+/).map(p => `<p>${esc(p)}</p>`).join('');

  /* ── Hoja de personaje (silla gamer) ── */
  type SheetTab = 'stats' | 'equip' | 'status';
  function sheetHtml(tab: SheetTab, equipIndex = -1) {
    const { stats, equipment, status } = data.sheet;
    const tabs = ([['stats', 'Stats'], ['equip', `Inventario ${state.seen.equip.length}/${equipment.length}`], ['status', 'Estados']] as [SheetTab, string][])
      .map(([id, label]) => `<button type="button" class="an-tab" data-an-sheet-tab="${id}" aria-pressed="${tab === id}">${label}</button>`).join('');
    let body = '';
    if (tab === 'stats') {
      body = `<ul class="an-stats">${stats.map(s => `
        <li>
          <div class="an-stat-head"><i class="ra ${s.icon}" aria-hidden="true" style="color:${s.color}"></i><strong>${s.label}</strong><span>${esc(s.full)}</span><em>${esc(s.val)} · ${esc(s.tier)}</em></div>
          <div class="an-stat-bar" aria-hidden="true"><span style="width:${s.w}%;background:${s.color}"></span></div>
          <p>${esc(s.bonus)}</p>
        </li>`).join('')}</ul>`;
    } else if (tab === 'equip') {
      const sel = equipIndex >= 0 ? equipment[equipIndex] : null;
      body = `<div class="an-inv">
        <ul class="an-inv-grid">${equipment.map((e, i) => `<li><button type="button" class="an-inv-slot${state.seen.equip.includes(i) ? ' is-seen' : ''}${i === equipIndex ? ' is-active' : ''}" data-an-equip="${i}" aria-label="${esc(e.name)}" aria-pressed="${i === equipIndex}"><i class="ra ${e.icon} ${e.color}" aria-hidden="true"></i></button></li>`).join('')}</ul>
        <div class="an-inv-detail" aria-live="polite">${sel
          ? `<p class="an-card-sub">${esc(sel.name)}</p><p class="an-inv-stats">${esc(sel.stats)}</p><p>${esc(sel.desc)}</p>`
          : '<p class="an-card-hint">Elegí un ítem para inspeccionarlo.</p>'}</div>
      </div>`;
    } else {
      body = `<ul class="an-status">${status.map(s => `
        <li class="is-${s.type.toLowerCase()}"><i class="ra ${s.icon} ${s.color}" aria-hidden="true"></i>
          <div><strong>${esc(s.label)}</strong> <span class="an-status-type">${esc(s.type)}</span><span class="an-inv-stats">${esc(s.stats)}</span><p>${esc(s.desc)}</p></div></li>`).join('')}</ul>`;
    }
    return `<div class="an-tabs" role="group" aria-label="Secciones de la hoja">${tabs}</div><div class="an-sheet">${body}</div>`;
  }
  function openSheet(tab: SheetTab = 'stats') {
    openDialog('Hoja de personaje · Osmar', sheetHtml(tab), true);
    react('detective');
  }

  /* ── Tablero de quests (notebook) ── */
  function questBoardHtml() {
    const arcs = [...new Set(data.quests.map(q => q.arc))];
    return `<p class="an-card-hint">Misiones secundarias que no salvaron el mundo, pero dejaron stats permanentes. Leídas: <strong>${state.seen.quests.length}/${data.quests.length}</strong> · +${QUEST_XP} XP cada una la primera vez.</p>
      ${arcs.map(arc => `<h3 class="an-board-arc">${esc(arc)}</h3>
        <ul class="an-board">${data.quests.filter(q => q.arc === arc).map(q => {
          const read = state.seen.quests.includes(q.id);
          return `<li><button type="button" class="an-quest${read ? ' is-read' : ''}" data-an-quest="${q.id}">
            <span class="an-quest-type">${esc(q.type)}</span><strong>${esc(q.title)}</strong><span class="an-quest-state">${read ? '✓ Leída' : '! Nueva'}</span></button></li>`;
        }).join('')}</ul>`).join('')}`;
  }
  function openQuestBoard() {
    openDialog('Tablero de side quests', questBoardHtml(), true);
    react('determined');
  }
  function openQuest(id: string) {
    const q = data.quests.find(x => x.id === id);
    if (!q || !dialogBody || !dialogTitle) return;
    dialogTitle.textContent = q.title;
    dialogBody.innerHTML = `
      <div class="an-quest-detail">
        <p class="an-card-sub">${esc(q.arc)} · ${esc(q.type)} · ${esc(q.status)}</p>
        <p class="an-quest-sub">${esc(q.sub)}</p>
        ${paras(q.text)}
        <dl class="an-quest-loot"><div><dt>Recompensa</dt><dd>${esc(q.reward)}</dd></div><div><dt>Stats</dt><dd>${esc(q.statGain)}</dd></div></dl>
        <p class="an-card-quote">“${esc(q.mood)}”</p>
        <p class="an-end-actions"><button type="button" class="an-btn" data-an-board>← Volver al tablero</button>${nextQuestButton(q.id)}</p>
      </div>`;
    dialogBody.scrollTop = 0;
    if (!state.seen.quests.includes(q.id)) {
      state.seen.quests.push(q.id);
      addXp(QUEST_XP, 'Side quest leída');
    }
    sfx.select();
  }
  function nextQuestButton(current: string) {
    const next = data.quests.find(q => q.id !== current && !state.seen.quests.includes(q.id));
    return next ? `<button type="button" class="an-btn an-btn-primary" data-an-quest="${next.id}">Siguiente quest nueva →</button>` : '';
  }

  /* ── Diario: todo lo descubierto, con modo "ver todo" ── */
  function journalHtml(tab: JournalTab) {
    const locked = (hint: string) => `<li class="an-j-locked"><span>???</span><em>${esc(hint)}</em></li>`;
    const counts = journalCounts();
    const labels = JOURNAL_LABELS;
    const tabs = (Object.keys(labels) as JournalTab[]).map(id =>
      `<button type="button" class="an-tab" data-an-journal-tab="${id}" aria-pressed="${tab === id}">${labels[id]} <small>${counts[id][0]}/${counts[id][1]}</small></button>`).join('');

    let body = '';
    if (tab === 'sheet') {
      body = state.found.includes('chair')
        ? `<p>Stats, inventario y estados. La ficha completa está en la silla gamer.</p><p><button type="button" class="an-btn an-btn-primary" data-an-sheet-open>Abrir hoja de personaje</button></p>`
        : `<ul class="an-j-list">${locked('Tocá la silla gamer del cuarto.')}</ul>`;
    } else if (tab === 'quests') {
      body = `<ul class="an-j-list">${data.quests.map(q => state.seen.quests.includes(q.id)
        ? `<li><button type="button" class="an-j-link" data-an-quest="${q.id}"><strong>${esc(q.title)}</strong><span>${esc(q.sub)}</span></button></li>`
        : locked('Side quest sin leer. Buscala en la notebook.')).join('')}</ul>`;
    } else if (tab === 'memories') {
      body = `<ul class="an-j-list an-j-memories">${data.memories.map((m, i) => state.seen.memories.includes(i)
        ? `<li><img src="${m.image}" alt="" width="96" height="96" loading="lazy" /><div><strong>${esc(m.title)}</strong>${memoryHtml(m)}</div></li>`
        : locked('Recuerdo guardado en el monitor CRT.')).join('')}</ul>`;
    } else if (tab === 'rescue') {
      const dexComplete = DEX_IDS.every(k => state.dex[k] > 0);
      body = `<ul class="an-dex">${data.rescue.dex.map(d => {
          const n = state.dex[d.id];
          const open = n > 0;
          return `<li class="${open ? '' : 'is-locked'}"><img src="${spriteURL(DEX_SPRITES[d.id], 6)}" alt="" width="72" height="48" />
            <strong>${open ? esc(d.name) : '???'}</strong>
            <span>${open ? `${esc(d.rate)} · ${esc(d.status)}` : 'Sin registrar. Buscalo en Rescue Run.'}</span>
            ${open ? `<p>${esc(d.notes)}</p><em>Rescatados por vos: ${n}</em>` : ''}</li>`;
        }).join('')}</ul>
        <h3 class="an-board-arc">Notas de campo</h3>
        <ul class="an-j-list">${data.rescue.notes.map((note, i) => NOTE_UNLOCKS[i]?.done(state.dex)
          ? `<li><strong>${esc(note.title)}</strong>${note.text.map(t => `<p>${esc(t)}</p>`).join('')}</li>`
          : locked(NOTE_UNLOCKS[i]?.need ?? '')).join('')}</ul>
        <h3 class="an-board-arc">Datos de la guild</h3>
        <ul class="an-j-list">${data.rescueFacts.map((f, i) => state.seen.facts.includes(i)
          ? `<li><p>${esc(f)}</p></li>` : locked('Hablá con el gato dormido.')).join('')}</ul>
        ${dexComplete ? `<div class="an-reveal"><p class="an-reveal-title">Si querés ayudar a la guild</p>${data.rescue.support.map(t => `<p>${esc(t)}</p>`).join('')}</div>` : ''}`;
    } else if (tab === 'bosses') {
      body = `<ul class="an-j-list">${data.bosses.map((b, i) => state.seen.bosses.includes(i)
        ? `<li><strong>${esc(b.name)}</strong> <span class="an-card-sub">Rango ${esc(b.rank)} · ${esc(b.domain)}</span><p>${esc(b.desc)}</p><p class="an-inv-stats">${esc(b.reward)}</p></li>`
        : locked(`${b.name}: derrotalo en Boss Battle (póster de Vader).`)).join('')}</ul>`;
    } else if (tab === 'lore') {
      const cats = [...new Set(data.lore.map(l => l.category))];
      body = cats.map(cat => {
        const items = data.lore.map((l, i) => ({ l, i })).filter(x => x.l.category === cat);
        const got = items.filter(x => state.seen.lore.includes(x.i)).length;
        return `<h3 class="an-board-arc">${esc(LORE_CATS[cat] ?? cat)} <small>${got}/${items.length}</small></h3>
          ${LORE_DESC[cat] ? `<p class="an-card-hint">${esc(LORE_DESC[cat])}</p>` : ''}
          <ul class="an-album">${items.map(({ l, i }) => state.seen.lore.includes(i)
            ? `<li><strong>${esc(l.source)}</strong><blockquote>“${esc(l.quote)}”</blockquote><p>${esc(l.description)}</p></li>`
            : '<li class="is-locked" aria-label="Carta sin descubrir"><span>?</span></li>').join('')}</ul>`;
      }).join('') + '<p class="an-card-hint">Las cartas salen de ¿De dónde es la frase?, Bug Hunt, Gato en el teclado, Data Pipeline y el Memotest. Para el final secreto alcanza con la mitad del álbum.</p>';
      if (state.seen.lore.length >= data.lore.length) body = `<div class="an-reveal"><p class="an-reveal-title">★ Álbum completo</p><p>Juntaste las ${data.lore.length} cartas. Oficialmente sabés más referencias mías que yo.</p></div>` + body;
    } else if (tab === 'bag') {
      const sel = ITEMS.find(it => it.id === bagSel && state.items.includes(it.id)) ?? ITEMS.find(it => it.id === state.equipped) ?? ITEMS.find(it => state.items.includes(it.id));
      const eq = ITEMS.find(it => it.id === state.equipped);
      const missing = ITEMS.filter(it => !state.items.includes(it.id));
      body = `<p class="an-card-hint">Algunos juegos te dan un ítem que ayuda en otro. Llevás uno a la vez y ningún juego lo necesita para terminarse.</p>
        <p class="an-best">${eq ? `Llevás <strong>${esc(eq.name)}</strong> para ${esc(GAMES[eq.to].title)}.` : 'No llevás nada equipado.'}</p>
        <div class="an-inv">
          <ul class="an-inv-grid">${ITEMS.map(it => state.items.includes(it.id)
            ? `<li><button type="button" class="an-inv-slot is-seen${it.id === sel?.id ? ' is-active' : ''}" data-an-bag="${it.id}" aria-label="${esc(it.name)}${it.id === state.equipped ? ', equipado' : ''}" aria-pressed="${it.id === sel?.id}">${itemImg(it, 36)}</button></li>`
            : '<li><span class="an-inv-slot is-locked" role="img" aria-label="Ítem sin conseguir">?</span></li>').join('')}</ul>
          <div class="an-inv-detail" aria-live="polite">${sel
            ? `<p class="an-card-sub">${esc(sel.name)}${sel.id === state.equipped ? ' · equipado' : ''}</p>
              <p class="an-inv-stats">Sale de ${esc(GAMES[sel.from].title)}</p>
              <p>${esc(sel.fx)}</p>
              <p>${sel.id === state.equipped
                ? '<button type="button" class="an-btn" data-an-item-off>Quitar</button>'
                : `<button type="button" class="an-btn an-btn-primary" data-an-item-on="${sel.id}">Equipar</button>`}</p>`
            : '<p class="an-card-hint">Todavía no tenés ítems. Cada uno sale de cumplir una meta en un juego.</p>'}</div>
        </div>
        ${missing.length ? `<h3 class="an-board-arc">Por conseguir</h3><ul class="an-j-list">${missing.map(it => locked(it.need)).join('')}</ul>` : ''}`;
    } else if (tab === 'secrets') {
      body = `<p class="an-card-hint">Easter eggs escondidos en el cuarto. Las pistas son a propósito vagas.</p>
        <ul class="an-j-list">${SECRETS.map(x => state.secrets.includes(x.id)
          ? `<li><strong>★ ${esc(x.title)}</strong><p>${esc(x.text)}</p></li>`
          : locked(x.hint)).join('')}</ul>`;
    }
    const main = Object.entries(counts).filter(([k]) => k !== 'bag').map(([, v]) => v);
    const total = main.reduce((a, [n]) => a + n, 0);
    const max = main.reduce((a, [, m]) => a + m, 0);
    return `<div class="an-journal-top">
        <p>Descubierto: <strong>${total}/${max}</strong></p>
      </div>
      <div class="an-tabs" role="group" aria-label="Secciones del Diario">${tabs}</div>
      <div class="an-journal-body">${body}</div>`;
  }
  let journalTab: JournalTab = 'quests';
  let bagSel = '';
  function openJournal(tab: JournalTab = journalTab) {
    journalTab = tab;
    openDialog('Diario', journalHtml(tab), true);
    if (!state.journal) { state.journal = true; checkMissions(); save(); render(); }
  }
  function refreshJournal() {
    if (dialogBody) dialogBody.innerHTML = journalHtml(journalTab);
  }

  /* ── Arcade ── */
  function openArcade() {
    const level = levelOf(state.xp);
    const row = (id: GameId) => {
      const g = GAMES[id];
      const locked = level < g.level;
      const st = state.games[id];
      return `<li class="an-arcade-row${locked ? ' is-locked' : ''}">
        <div><strong>${esc(g.title)}</strong><span>${locked ? `🔒 Nivel ${g.level} · ${LEVELS[g.level - 1].name}` : st ? `Récord ${st.best} pts · ${st.plays} partida${st.plays === 1 ? '' : 's'}` : 'Sin jugar'}</span></div>
        <button type="button" class="an-btn${locked ? '' : ' an-btn-primary'}" data-an-game="${id}">${locked ? 'Ver' : '▶ Jugar'}</button>
      </li>`;
    };
    const ids = (Object.keys(GAMES) as GameId[]).sort((a, b) => GAMES[a].level - GAMES[b].level);
    const group = (title: string, list: GameId[]) => `<h3 class="an-board-arc">${title}</h3><ul class="an-arcade">${list.map(row).join('')}</ul>`;
    openDialog('Arcade', `${group('🐾 Michis y rescates', ids.filter(i => GAMES[i].group === 'michis'))}${group('🎮 Hobbies y referencias', ids.filter(i => !GAMES[i].group))}<p class="an-card-hint">Cada juego da XP la primera vez y cada vez que superás tu récord.</p>`);
    react('happy');
  }

  /* ── Final secreto ── */
  function openSecret() {
    const c = completion();
    if (!c.complete) {
      const missing = c.parts.filter(([, n, m]) => n < m);
      openDialog('Final secreto · bloqueado', `
        <p>El final secreto se abre cuando explorás el 100% del cuarto. Vas ${c.done} de ${c.total} (${c.pct}%).</p>
        <ul class="an-j-list an-secret-missing">${missing.map(([t, n, m]) => `<li><strong>${esc(t)}</strong> <span class="an-card-sub">${n}/${m}</span></li>`).join('')}</ul>
`);
      return;
    }
    track('final_secret');
    openDialog('Final secreto · Save file completo', `
      <div class="an-secret">
        <p>Exploraste el 100% del cuarto. Eso significa que lo recorriste entero, jugaste todo, rescataste gatitos y descubriste mis referencias. Ya sabés más de mí que mucha gente que me ve todos los días.</p>
        <p>Si algo de esto te sacó una sonrisa, o si tenés una quest en mente (un proyecto, una idea o simplemente ganas de charlar de anime o de datos), escribime. Prometo responder con menos bugs que Bug Hunt.</p>
        <a class="an-btn an-btn-primary" href="${data.contactUrl}">Empezar una quest juntos</a>
      </div>`);
    react('kawaii', 2600);
  }

  /* ── Delegación de clics ── */
  root.addEventListener('click', e => {
    const t = e.target as Element;
    const obj = t.closest<HTMLElement>('[data-an-object]');
    if (obj) {
      const def = OBJECTS.find(o => o.id === obj.dataset.anObject);
      if (!def) return;
      sfx.select();
      track('object', { id: def.id });
      if (def.game) gameIntro(def.game);
      else if (def.arcade) openArcade();
      else if (def.story) openStory(def.story);
      return;
    }
    if (t.closest('[data-an-arcade-open]')) return openArcade();
    const journalBtn = t.closest<HTMLElement>('[data-an-journal-open]');
    if (journalBtn) {
      return openJournal();
    }
    const jTab = t.closest<HTMLElement>('[data-an-journal-tab]');
    if (jTab) { journalTab = jTab.dataset.anJournalTab as JournalTab; refreshJournal(); sfx.select(); return; }
    const bag = t.closest<HTMLElement>('[data-an-bag]');
    if (bag) { bagSel = bag.dataset.anBag as string; refreshJournal(); $<HTMLElement>(`[data-an-bag="${bagSel}"]`, dialogBody ?? undefined)?.focus(); sfx.select(); return; }
    const itemOn = t.closest<HTMLElement>('[data-an-item-on]');
    const itemOff = t.closest<HTMLElement>('[data-an-item-off]');
    if (itemOn || itemOff) {
      state.equipped = itemOn ? itemOn.dataset.anItemOn as string : null;
      if (itemOn) bagSel = state.equipped as string;
      save(); sfx.select();
      const from = (itemOn?.dataset.anItemGame || itemOff?.dataset.anItemOff) as GameId | undefined;
      if (from) gameIntro(from); else refreshJournal();
      return;
    }
    if (t.closest('[data-an-sheet-open]')) return openSheet();
    const sTab = t.closest<HTMLElement>('[data-an-sheet-tab]');
    if (sTab && dialogBody) { dialogBody.innerHTML = sheetHtml(sTab.dataset.anSheetTab as SheetTab); sfx.select(); return; }
    const equip = t.closest<HTMLElement>('[data-an-equip]');
    if (equip && dialogBody) {
      const i = Number(equip.dataset.anEquip);
      const isNew = !state.seen.equip.includes(i);
      markSeen(state.seen.equip, i);
      dialogBody.innerHTML = sheetHtml('equip', i);
      $<HTMLElement>(`[data-an-equip="${i}"]`, dialogBody)?.focus();
      sfx.select();
      if (isNew) { checkMissions(); save(); render(); }
      return;
    }
    if (t.closest('[data-an-board]')) { if (dialogTitle) dialogTitle.textContent = 'Tablero de side quests'; if (dialogBody) dialogBody.innerHTML = questBoardHtml(); return; }
    const quest = t.closest<HTMLElement>('[data-an-quest]');
    if (quest) return openQuest(quest.dataset.anQuest as string);
    const game = t.closest<HTMLElement>('[data-an-game]');
    if (game) return gameIntro(game.dataset.anGame as GameId);
    const play = t.closest<HTMLElement>('[data-an-play]');
    if (play) {
      if (play.hasAttribute('data-an-unmute')) { state.muted = false; save(); render(); }
      playGame(play.dataset.anPlay as GameId);
      return;
    }
    if (t.closest('[data-an-dialog-close-inline]')) return dialog?.close();
    if (t.closest('[data-an-secret]')) return openSecret();
    if (t.closest('[data-an-night]')) { state.night = !state.night; save(); render(); sfx.select(); return; }
    if (t.closest('[data-an-mute]')) { state.muted = !state.muted; save(); render(); return; }
    const reset = t.closest<HTMLButtonElement>('[data-an-reset]');
    if (reset) {
      if (reset.dataset.confirm) {
        state = freshState(state.muted);
        save(); render();
        reset.textContent = 'Reiniciar progreso';
        delete reset.dataset.confirm;
        say('Save file borrado. Empecemos de nuevo.');
      } else {
        reset.dataset.confirm = '1';
        reset.textContent = '¿Seguro? Tocá de nuevo';
        window.setTimeout(() => { reset.textContent = 'Reiniciar progreso'; delete reset.dataset.confirm; }, 3000);
      }
    }
  });

  /* ── Easter eggs de teclado: Konami, "why" y "marcopolo" (solo con el cuarto a la vista) ── */
  const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
  let konamiAt = 0;
  let typed = '';
  const onSecretKeys = (e: KeyboardEvent) => {
    if (dialog?.open || e.ctrlKey || e.metaKey || e.altKey) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;
    const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    konamiAt = key === KONAMI[konamiAt] ? konamiAt + 1 : key === KONAMI[0] ? 1 : 0;
    if (konamiAt === KONAMI.length) {
      konamiAt = 0;
      state.retro = !state.retro;
      save(); render();
      if (!unlockSecret('retro')) say(state.retro ? 'Modo retro encendido.' : 'Modo retro apagado. Volvimos a la alta definición.');
    }
    if (e.key.length !== 1) return;
    typed = (typed + key).slice(-9);
    if (typed.endsWith('why')) unlockSecret('why') || say('Seguimos sin respuesta final. Pero hay cafecito.');
    if (typed === 'marcopolo') {
      root.classList.add('is-marco');
      window.setTimeout(() => root.classList.remove('is-marco'), 6000);
      unlockSecret('marcopolo') || say('¡Polo! Ahí están todos los objetos.');
    }
  };
  document.addEventListener('keydown', onSecretKeys);

  /* ── Quiet Hours: 5 minutos sin actividad y el cuarto baja el volumen ── */
  const IDLE_MS = 5 * 60 * 1000;
  let idleTimer = 0;
  let lastPoke = 0;
  const wake = () => {
    const now = Date.now();
    if (now - lastPoke < 1000 && !root.classList.contains('is-quiet')) return;
    lastPoke = now;
    if (root.classList.contains('is-quiet')) {
      root.classList.remove('is-quiet');
      say('¡Volviste! El cuarto siguió en silencio mientras no estabas.');
      unlockSecret('quiet');
    }
    window.clearTimeout(idleTimer);
    idleTimer = window.setTimeout(() => {
      if (dialog?.open || document.hidden) return wake();
      root.classList.add('is-quiet');
      say('Zzz… Quiet Hours. Movete cuando quieras volver.');
    }, IDLE_MS);
  };
  const IDLE_EVENTS = ['pointermove', 'keydown', 'pointerdown', 'scroll', 'touchstart'] as const;
  IDLE_EVENTS.forEach(ev => document.addEventListener(ev, wake, { passive: true }));
  wake();
  document.addEventListener('astro:before-swap', () => {
    document.removeEventListener('keydown', onSecretKeys);
    IDLE_EVENTS.forEach(ev => document.removeEventListener(ev, wake));
    window.clearTimeout(idleTimer);
    document.documentElement.classList.remove('an-retro');
  }, { once: true });

  /* ── Analítica de enlaces y de la versión corta ── */
  root.querySelectorAll<HTMLElement>('[data-an-track]').forEach(el => el.addEventListener('click', () => track(el.dataset.anTrack as string)));
  $<HTMLDetailsElement>('[data-an-tldr]')?.addEventListener('toggle', e => { if ((e.target as HTMLDetailsElement).open) track('tldr_open'); });

  /* ── Pintar íconos pixel de los marcadores ── */
  root.querySelectorAll<HTMLImageElement>('[data-an-icon]').forEach(img => {
    const def = OBJECTS.find(o => o.id === img.dataset.anIcon);
    if (def?.icon) img.src = spriteURL(def.icon, 3);
  });

  const advEndings = Object.keys(state.mem).filter(k => k.startsWith('adv.end_')).length;
  if (advEndings && !state.games.adv) {
    // Partidas guardadas antes de que cerrar el diálogo registrara el resultado: se cobran ahora.
    state.games.adv = { plays: 1, best: advEndings * 25 };
    state.xp += FIRST_PLAY_XP + GAMES.adv.maxXp(advEndings * 25);
  }

  // Partidas guardadas de antes de la Mochila: se entregan los ítems ya ganados.
  awardItems();
  checkMissions();
  save();
  render();
  say(state.xp ? `¡Volviste! Nivel ${levelOf(state.xp)}. Seguimos donde quedamos.` : 'Bienvenido a mi cuarto. Tocá los objetos que brillan. Algunos cuentan algo de mí y otros son juegos.');
});

export {};
