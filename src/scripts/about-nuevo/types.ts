export interface GameResult {
  /** Puntaje final de la partida. */
  score: number;
  /** Resumen corto para la pantalla final ("12 bugs aplastados · 1 llegó a producción"). */
  summary: string;
  /** Datos extra que las misiones pueden mirar (por ejemplo, gatitos rescatados o movimientos). */
  stats: Record<string, number>;
}

export interface GameApi {
  root: HTMLElement;
  reduceMotion: boolean;
  sfx: { hit: () => void; miss: () => void; win: () => void };
  /** Texto del marcador superior (tiempo, vidas, puntos). */
  setHud: (text: string) => void;
  end: (result: GameResult) => void;
  /** Resultado parcial: si el visitante cierra el diálogo sin tocar «Terminar», se registra igual. */
  progress: (result: GameResult) => void;
  data: AboutNuevoData;
  /** Memoria persistente del juego (niveles desbloqueados, récords por nivel). */
  memory: { get: (key: string) => number; set: (key: string, value: number) => void };
  /** Sonido apagado por el visitante. */
  muted: boolean;
  /** El visitante lleva equipado el ítem de la Mochila que ayuda en este juego. */
  perk: boolean;
  /** Agrega una carta de Dev Lore al álbum. Devuelve true si era nueva. */
  unlockLore: (index: number) => boolean;
  /** Cartas de Dev Lore ya desbloqueadas (índices). */
  loreSeen: () => number[];
  /** Bosses ya derrotados (índices). */
  bossesSeen: () => number[];
}

export interface GameModule {
  start: (api: GameApi) => () => void;
}

export interface LoreEntry { quote: string; source: string; description: string }
export interface MemoPair extends LoreEntry { id: string; lore: number }

export interface QuestEntry {
  id: string; title: string; sub: string; text: string; arc: string; type: string;
  reward: string; statGain: string; status: string; mood: string;
}

export interface AboutNuevoData {
  memo: MemoPair[];
  rescueFacts: string[];
  rescue: {
    dex: { id: 'cat' | 'dog' | 'possum' | 'bird'; name: string; rate: string; status: string; notes: string }[];
    notes: { id: string; title: string; text: string[] }[];
    careRoute: string[];
    shiny: string;
    hardPart: string[];
    support: string[];
  };
  quests: QuestEntry[];
  sheet: {
    stats: { label: string; full: string; icon: string; val: string; tier: string; color: string; w: number; bonus: string }[];
    equipment: { icon: string; name: string; stats: string; desc: string; color: string }[];
    status: { icon: string; label: string; type: string; stats: string; desc: string; color: string }[];
  };
  bosses: { name: string; desc: string; status: string; rank: string; domain: string; reward: string }[];
  lore: (LoreEntry & { category: string; quiz: boolean })[];
  memories: { title: string; tag: string; subtitle: string; summary: string; text: string; reward: string; fragments: { label: string; text: string }[]; image: string }[];
  frames: Record<string, string>;
  contactUrl: string;
  aboutUrl: string;
  projectsUrl: string;
}
