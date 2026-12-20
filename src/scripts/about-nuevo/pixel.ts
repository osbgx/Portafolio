/**
 * Sprites pixel art dibujados en código: cada sprite es una grilla de caracteres y una paleta.
 * Así todos los gráficos de los minijuegos comparten tamaño de píxel, paleta y estilo,
 * sin depender de imágenes externas.
 */
export interface Sprite {
  rows: string[];
  pal: Record<string, string>;
}

const cache = new Map<string, string>();

export function drawSprite(ctx: CanvasRenderingContext2D, sprite: Sprite, x: number, y: number, scale = 1, flip = false) {
  const w = sprite.rows[0].length;
  sprite.rows.forEach((row, ry) => {
    for (let rx = 0; rx < row.length; rx++) {
      const color = sprite.pal[row[rx]];
      if (!color) continue;
      ctx.fillStyle = color;
      const px = flip ? x + (w - 1 - rx) * scale : x + rx * scale;
      ctx.fillRect(Math.round(px), Math.round(y + ry * scale), scale, scale);
    }
  });
}

/** Devuelve el sprite como imagen (data URL) para usarlo en <img>. */
export function spriteURL(sprite: Sprite, scale = 4): string {
  const key = sprite.rows.join('|') + JSON.stringify(sprite.pal) + scale;
  const hit = cache.get(key);
  if (hit) return hit;
  const canvas = document.createElement('canvas');
  canvas.width = sprite.rows[0].length * scale;
  canvas.height = sprite.rows.length * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  drawSprite(ctx, sprite, 0, 0, scale);
  const url = canvas.toDataURL('image/png');
  cache.set(key, url);
  return url;
}

export const spriteSize = (sprite: Sprite) => ({ w: sprite.rows[0].length, h: sprite.rows.length });

/* ── Paleta común ── */
const GOLD = '#f0cb74';
const GOLD_D = '#b8862e';

/* ── Bug Hunt ── */
export const BUG_A: Sprite = {
  rows: [
    '..l...l..',
    '...l.l...',
    '..GGGGG..',
    'lGwGGGwGl',
    '.GgGGGgG.',
    'lGGgGgGGl',
    '..GGGGG..',
    '.l..l..l.',
  ],
  pal: { G: '#7ccf52', g: '#2f6b2a', w: '#f4ffe8', l: '#c8e6a0' },
};
export const BUG_B: Sprite = {
  rows: [
    '.l.....l.',
    '..l...l..',
    '..GGGGG..',
    '.GwGGGwG.',
    'lGgGGGgGl',
    '.GGgGgGG.',
    'l.GGGGG.l',
    '..l.l.l..',
  ],
  pal: BUG_A.pal,
};
export const FEATURE: Sprite = {
  rows: [
    '....y....',
    '...yYy...',
    'yyyYYYyyy',
    '.yYYwYYy.',
    '..yYYYy..',
    '..yYyYy..',
    '.yYy.yYy.',
    '.yy...yy.',
  ],
  pal: { Y: GOLD, y: GOLD_D, w: '#fff6d8' },
};

/* ── Rescue Run ── */
const catRows = [
  'O........O',
  'OO......OO',
  'OOOOOOOOOO',
  'OeeOOOOeeO',
  'OOOOppOOOO',
  'OOOOOOOOOO',
  '.OOOOOOOO.',
  '.OO....OO.',
];
export const CAT_ORANGE: Sprite = { rows: catRows, pal: { O: '#e8893a', e: '#1f3a1f', p: '#f2a0ae' } };
export const CAT_BLACK: Sprite = { rows: catRows, pal: { O: '#34323a', e: '#f0d040', p: '#e89aa8' } };
export const CAT_WHITE: Sprite = { rows: catRows, pal: { O: '#f1ece0', e: '#3a7ad8', p: '#f2a0ae' } };
export const CATS = [CAT_ORANGE, CAT_BLACK, CAT_WHITE];

export const BOX: Sprite = {
  rows: [
    '.tttt....tttt.',
    'tttttt..tttttt',
    'BBBBBBBBBBBBBB',
    'BbbbbbbbbbbbbB',
    'BbbbbHbbHbbbbB',
    'BbbbbHHHHbbbbB',
    'BbbbbbHHbbbbbB',
    'BbbbbbbbbbbbbB',
    'BBBBBBBBBBBBBB',
  ],
  pal: { t: '#e2bc76', B: '#8a5a2a', b: '#b07a3e', H: '#e86a6a' },
};

export const PLAYER: Sprite = {
  rows: [
    '..hhhh..',
    '.hhhhhh.',
    '.hsssss.',
    '.sesess.',
    '.ssssss.',
    '..ssss..',
    '.JwwwwJ.',
    'JJwwwwJJ',
    'sJwwwwJs',
    '.JwwwwJ.',
    '.pp..pp.',
    '.kk..kk.',
  ],
  pal: { h: '#7a4a24', s: '#f0b98a', e: '#2a1a10', J: '#6a6a2e', w: '#ece6da', p: '#3a3040', k: '#1e1810' },
};

export const HEART: Sprite = {
  rows: [
    '.RR.RR.',
    'RRRRRRR',
    'RRRRRRR',
    '.RRRRR.',
    '..RRR..',
    '...R...',
  ],
  pal: { R: '#e84a4a' },
};

/* ── Memotest: íconos de referencias (dibujos propios, genéricos) ── */
export const ICON_SWORD: Sprite = {
  rows: [
    '.....ww.....',
    '.....wW.....',
    '.....wW.....',
    '.....wW.....',
    '.....wW.....',
    '.....wW.....',
    '.....wW.....',
    '..bbbbbbbb..',
    '.....pp.....',
    '.....pp.....',
    '....bbbb....',
    '.....bb.....',
  ],
  pal: { w: '#e8f0f8', W: '#9ab0c8', b: '#4a6ad8', p: '#7a4a24' },
};
export const ICON_SABER: Sprite = {
  rows: [
    '.....gG.....',
    '.....gG.....',
    '.....gG.....',
    '.....gG.....',
    '.....gG.....',
    '.....gG.....',
    '.....gG.....',
    '....mmmm....',
    '.....kk.....',
    '.....mm.....',
    '.....kk.....',
    '.....mm.....',
  ],
  pal: { g: '#7dff8a', G: '#d8ffe0', m: '#b0b0b8', k: '#3a3a40' },
};
export const ICON_RING: Sprite = {
  rows: [
    '............',
    '....YYYY....',
    '..YYyyyyYY..',
    '.Yy......yY.',
    '.Y........Y.',
    'Yy........yY',
    'Yy........yY',
    '.Y........Y.',
    '.Yy......yY.',
    '..YYyyyyYY..',
    '....YYYY....',
    '............',
  ],
  pal: { Y: GOLD, y: GOLD_D },
};
export const ICON_CROWN: Sprite = {
  rows: [
    '............',
    '............',
    'Y....YY....Y',
    'YY..YYYY..YY',
    'YYYYYYYYYYYY',
    'YrYYYbbYYYrY',
    'YYYYYYYYYYYY',
    'yyyyyyyyyyyy',
    '............',
    '............',
    '............',
    '............',
  ],
  pal: { Y: GOLD, y: GOLD_D, r: '#e84040', b: '#4a8ae8' },
};
export const ICON_PILLS: Sprite = {
  rows: [
    '............',
    '............',
    '..RRRRrr....',
    '.RRRRRrrr...',
    '..RRRRrr....',
    '............',
    '............',
    '....BBBBbb..',
    '...BBBBBbbb.',
    '....BBBBbb..',
    '............',
    '............',
  ],
  pal: { R: '#e84040', r: '#a02020', B: '#4a8ae8', b: '#2a4aa0' },
};
export const ICON_MASK: Sprite = {
  rows: [
    '............',
    '............',
    '............',
    '.wwww..wwww.',
    'wwwwwwwwwwww',
    'wwkkwwwwkkww',
    'wwkkwwwwkkww',
    '.wwwwwwwwww.',
    '..ww....ww..',
    '............',
    '............',
    '............',
  ],
  pal: { w: '#f4f0e8', k: '#1a1a1a' },
};
export const ICON_PICKAXE: Sprite = {
  rows: [
    '..CCCCCCC...',
    '.CC..d..CC..',
    'C....d....C.',
    '.....d......',
    '.....d......',
    '.....d......',
    '.....d......',
    '.....d......',
    '.....d......',
    '.....d......',
    '............',
    '............',
  ],
  pal: { C: '#5ae0d8', d: '#8a5a2a' },
};
export const ICON_DINO: Sprite = {
  rows: [
    '......gggg..',
    '.....gggggg.',
    '.....gg.gggg',
    '.....ggggg..',
    'g....gggg...',
    'gg..ggggg...',
    '.ggggggg.g..',
    '..gggggg....',
    '...gggg.....',
    '...g..g.....',
    '...g..gg....',
    '...gg.......',
  ],
  pal: { g: '#7ab05a' },
};

/* ── Objetos del cuarto ── */
export const ICON_CUP: Sprite = {
  rows: [
    '..s..s....',
    '...s..s...',
    '..s..s....',
    'MMMMMMM...',
    'MccccccMM.',
    'MccccccM.M',
    'MccccccMM.',
    '.MccccM...',
    '..MMMM....',
  ],
  pal: { M: '#e8e2d4', c: '#6a3e1e', s: '#a89a88' },
};
export const ICON_NOTE: Sprite = {
  rows: [
    '...TTTTT',
    '...TTTTT',
    '...T...T',
    '...T...T',
    '...T...T',
    '.TTT.TTT',
    'TTTTTTTT',
    '.TT..TT.',
  ],
  pal: { T: '#5ad8d0' },
};
export const ICON_SCROLL: Sprite = {
  rows: [
    '.pppppppp.',
    'PpppppppPP',
    '.p------p.',
    '.p------p.',
    '.p----..p.',
    '.p------p.',
    '.p---...p.',
    'PpppppppPP',
    '.pppppppp.',
  ],
  pal: { p: '#e8d4a0', P: '#b8986a', '-': '#7a5a3a' },
};
export const ICON_SKULL: Sprite = {
  rows: [
    '..wwwwww..',
    '.wwwwwwww.',
    'wwwwwwwwww',
    'wkkwwwwkkw',
    'wkkwwwwkkw',
    'wwwwkkwwww',
    '.wwwwwwww.',
    '..w.ww.w..',
  ],
  pal: { w: '#efe6d2', k: '#2a1a14' },
};
export const ICON_GAMEPAD: Sprite = {
  rows: [
    '.GGGGGGGGG.',
    'GGkGGGGGrGG',
    'GkkkGGGrGrG',
    'GGkGGGGGrGG',
    '.GGG...GGG.',
  ],
  pal: { G: GOLD, k: '#2a1a10', r: '#e84a4a' },
};

/* ── Guild de rescate: más especies y comida ── */
export const DOG: Sprite = {
  rows: [
    'EE..........',
    'EDDD........',
    'DDkDD.......',
    'DDDDDDDDDD.T',
    '.nDDDDDDDDDT',
    '..DDDDDDDDD.',
    '..DD.DD.DD..',
    '..DD.DD.DD..',
  ],
  pal: { D: '#c8955a', E: '#8a5a2a', k: '#1e1410', n: '#2a1a10', T: '#c8955a' },
};
export const POSSUM: Sprite = {
  rows: [
    '.ww.........',
    'wwwwwGGGG...',
    'kwwwGGGGGG..',
    'pwwGGGGGGGG.',
    '..GGGGGGGGG.',
    '..ss..ss..tt',
    '..........tt',
  ],
  pal: { w: '#efe8dc', G: '#9a9aa2', k: '#1e1810', p: '#f2a0ae', s: '#e8c8c0', t: '#e8c8c0' },
};
export const BIRD: Sprite = {
  rows: [
    '..bbb..',
    '.bbkbb.',
    'obbbbbB',
    '.bbbbBB',
    '..bbb..',
    '..y.y..',
  ],
  pal: { b: '#d8b070', B: '#a07840', k: '#1e1810', o: '#f0a030', y: '#f0a030' },
};
export const FOOD_DRY: Sprite = {
  rows: [
    '..k.k.k...',
    '.k.k.k.k..',
    'BBBBBBBBBB',
    '.BbbbbbbB.',
    '..BBBBBB..',
  ],
  pal: { k: '#9a6a3a', B: '#4a7ad8', b: '#7aa0e8' },
};
export const FOOD_WET: Sprite = {
  rows: [
    '.mmmmmmmm.',
    'mmrmmrmmmm',
    'BBBBBBBBBB',
    '.BbbbbbbB.',
    '..BBBBBB..',
  ],
  pal: { m: '#c86a5a', r: '#e8a090', B: '#d85a8a', b: '#f08ab0' },
};
export const FOOD_MED: Sprite = {
  rows: [
    '...wwRR...',
    '..wwwRRR..',
    'BBBBBBBBBB',
    '.BbbbbbbB.',
    '..BBBBBB..',
  ],
  pal: { w: '#f4f0e8', R: '#e84a4a', B: '#5aa05a', b: '#8ad08a' },
};
export const ICON_CROSS: Sprite = {
  rows: [
    '...RRRR...',
    '...RRRR...',
    'RRRRRRRRRR',
    'RRRRRRRRRR',
    '...RRRR...',
    '...RRRR...',
  ],
  pal: { R: '#e84a4a' },
};

/* ── Mochila: ítems que un juego da para otro ── */
export const ITEM_DUCK: Sprite = {
  rows: [
    '...YYY....',
    '..YYYYY...',
    '..YYkYYoo.',
    '..YYYYYoo.',
    '...YYY....',
    'YYYYYYYY..',
    'YYYYYYYYY.',
    '.YYYYYYYY.',
    '..YYYYYY..',
  ],
  pal: { Y: '#f0cb40', k: '#1a1206', o: '#e8893a' },
};
export const ITEM_TREATS: Sprite = {
  rows: [
    '...T..T...',
    '..BBBBBB..',
    '.BBbbbbBB.',
    'BBbbbbbbBB',
    'BBbFbbFbBB',
    'BBbbFFbbBB',
    'BBbbFFbbBB',
    'BBbbbbbbBB',
    '.BBBBBBBB.',
  ],
  pal: { B: '#c86a3a', b: '#e8a060', F: '#6a3e1e', T: '#e84a4a' },
};
export const ITEM_WAND: Sprite = {
  rows: [
    '.......PPp',
    '......PPpP',
    '.......pPP',
    '......s.P.',
    '.....s....',
    '....s.....',
    '...s......',
    '..s.......',
    '.s........',
    's.........',
  ],
  pal: { P: '#d8b0ec', p: '#8a5ab0', s: GOLD_D },
};
export const ITEM_KIT: Sprite = {
  rows: [
    '...MMMM...',
    '...M..M...',
    'WWWWWWWWWW',
    'WWWWRRWWWW',
    'WWWWRRWWWW',
    'WWRRRRRRWW',
    'WWRRRRRRWW',
    'WWWWRRWWWW',
    'WWWWRRWWWW',
    'WWWWWWWWWW',
  ],
  pal: { W: '#f1ece0', R: '#e84a4a', M: '#8a8a8a' },
};
export const ITEM_BOOKMARK: Sprite = {
  rows: [
    '.GGGGGGGG.',
    'GBBBBBBBBG',
    'GBBBBBBBBG',
    'GBByyyyBBG',
    'GBBBBBBBBG',
    'GBBBBBBBBG',
    'GwwwwwwwwG',
    '.GGGrGGGG.',
    '....r.....',
    '....rr....',
  ],
  pal: { B: '#4a8a4a', G: '#2a4a2a', y: GOLD, w: '#e8e2d4', r: '#e84a4a' },
};
