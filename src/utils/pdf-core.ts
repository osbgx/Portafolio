// Núcleo para generar PDF en el navegador, sin librerías.
// Usa las fuentes estándar Helvetica (no se incrustan) con codificación WinAnsi,
// que cubre las letras con tilde, la ñ y los signos ¿ ¡.

// Anchos de Helvetica y Helvetica-Bold (AFM), caracteres 32 a 126, en milésimas de em.
const W_REG = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
const W_BOLD = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];

export type Font = 'reg' | 'bold';
export type RGB = [number, number, number];

export const hex = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as RGB;
const INK = hex('#111418');
const LINE = hex('#d9dee3');

/** Deja solo caracteres que WinAnsi puede mostrar. */
export function clean(text: string) {
  return text
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, '-')
    .replace(/…/g, '...')
    .replace(/₲/g, 'Gs.')
    .replace(/[^\x20-\xFF]/g, '');
}

function charWidth(ch: string, font: Font) {
  const table = font === 'bold' ? W_BOLD : W_REG;
  let code = ch.charCodeAt(0);
  if (code > 126) {
    if (ch === '¿') return font === 'bold' ? 611 : 611;
    if (ch === '¡') return 333;
    if (ch === 'º' || ch === 'ª') return font === 'bold' ? 365 : 370;
    const base = ch.normalize('NFD')[0];
    code = base.charCodeAt(0);
    if (code > 126 || code < 32) return 556;
  }
  return table[code - 32] ?? 556;
}

export const textWidth = (text: string, font: Font, size: number) =>
  [...clean(text)].reduce((w, ch) => w + charWidth(ch, font), 0) * size / 1000;

export function wrap(text: string, font: Font, size: number, maxWidth: number) {
  const words = clean(text).split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (current && textWidth(test, font, size) > maxWidth) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export const esc = (s: string) => clean(s).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
const n = (v: number) => (Math.round(v * 100) / 100).toString();

export class Page {
  ops: string[] = [];
  text(x: number, y: number, str: string, size: number, font: Font = 'reg', color: RGB = INK) {
    this.ops.push(`BT /${font === 'bold' ? 'F2' : 'F1'} ${n(size)} Tf ${color.map(n).join(' ')} rg ${n(x)} ${n(y)} Td (${esc(str)}) Tj ET`);
  }
  textRight(xRight: number, y: number, str: string, size: number, font: Font = 'reg', color: RGB = INK) {
    this.text(xRight - textWidth(str, font, size), y, str, size, font, color);
  }
  rect(x: number, y: number, w: number, h: number, color: RGB) {
    this.ops.push(`${color.map(n).join(' ')} rg ${n(x)} ${n(y)} ${n(w)} ${n(h)} re f`);
  }
  line(x1: number, y1: number, x2: number, y2: number, color: RGB = LINE, width = 0.75) {
    this.ops.push(`${color.map(n).join(' ')} RG ${n(width)} w ${n(x1)} ${n(y1)} m ${n(x2)} ${n(y2)} l S`);
  }
}

export const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

export const longDate = (date: Date) => `${date.getDate()} de ${MONTHS[date.getMonth()]} de ${date.getFullYear()}`;

/** Arma el archivo PDF a partir de las páginas dibujadas (tamaño A4). */
export function assemblePdf(pages: Page[], meta: { title: string; author: string; creator: string }, W = 595.28, H = 841.89): Blob {
  // Ensamblado del archivo PDF
  const objects: string[] = [];
  const add = (body: string) => { objects.push(body); return objects.length; };
  const catalog = add('');
  const pagesObj = add('');
  const f1 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  const f2 = add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
  const kids: number[] = [];
  for (const p of pages) {
    const stream = p.ops.join('\n');
    const content = add(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
    kids.push(add(`<< /Type /Page /Parent ${pagesObj} 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> >> /Contents ${content} 0 R >>`));
  }
  objects[catalog - 1] = `<< /Type /Catalog /Pages ${pagesObj} 0 R >>`;
  objects[pagesObj - 1] = `<< /Type /Pages /Kids [${kids.map((k) => `${k} 0 R`).join(' ')}] /Count ${kids.length} >>`;
  const info = add(`<< /Title (${esc(meta.title)}) /Author (${esc(meta.author)}) /Creator (${esc(meta.creator)}) >>`);

  let out = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
  const offsets: number[] = [];
  objects.forEach((body, i) => {
    offsets.push(out.length);
    out += `${i + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xref = out.length;
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  out += offsets.map((o) => `${String(o).padStart(10, '0')} 00000 n \n`).join('');
  out += `trailer\n<< /Size ${objects.length + 1} /Root ${catalog} 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF`;

  // Cada carácter es un byte (Latin-1), así que las posiciones calculadas coinciden con los bytes.
  const bytes = new Uint8Array(out.length);
  for (let i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 0xff;
  return new Blob([bytes], { type: 'application/pdf' });
}
