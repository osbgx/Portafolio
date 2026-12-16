// Genera la cotización en PDF directamente en el navegador (ver pdf-core).
import { formatGs, type Quote, type QuoteState } from './quote';
import { quoteNotes, maintenance } from '../data/cotizador';
import { hex, wrap, Page, assemblePdf, longDate } from './pdf-core';

const C = {
  ink: hex('#111418'),
  muted: hex('#5b6470'),
  line: hex('#d9dee3'),
  band: hex('#080a0c'),
  green: hex('#3FAF6C'),
  cyan: hex('#22D3EE'),
  white: hex('#ffffff'),
  soft: hex('#eef7f2'),
};

export function quoteNumber(date = new Date()) {
  const pad = (v: number) => String(v).padStart(2, '0');
  return `COT-${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}`;
}

export function buildQuotePdf(quote: Quote, state: QuoteState, opts: { whatsapp: string; site: string; date?: Date }): Blob {
  const date = opts.date ?? new Date();
  const W = 595.28, H = 841.89, M = 48, R = W - M;
  const pages: Page[] = [];
  let page = new Page();
  pages.push(page);
  let y = 0;

  const header = (first: boolean) => {
    const bandH = first ? 92 : 40;
    page.rect(0, H - bandH, W, bandH, C.band);
    page.rect(0, H - bandH - 3, W / 2, 3, C.green);
    page.rect(W / 2, H - bandH - 3, W / 2, 3, C.cyan);
    if (first) {
      page.text(M, H - 44, 'Osmar Bogarín', 20, 'bold', C.white);
      page.text(M, H - 64, 'Desarrollo web', 10.5, 'reg', hex('#9aa4ae'));
      page.textRight(R, H - 44, opts.site, 10.5, 'bold', C.white);
      page.textRight(R, H - 62, `WhatsApp +${opts.whatsapp}`, 10, 'reg', hex('#9aa4ae'));
      y = H - bandH - 44;
    } else {
      page.text(M, H - 26, 'Osmar Bogarín - Cotización estimada', 10, 'bold', C.white);
      y = H - bandH - 32;
    }
  };

  const ensure = (needed: number) => {
    if (y - needed < 58) {
      page = new Page();
      pages.push(page);
      header(false);
    }
  };

  header(true);

  // Título y datos de la cotización
  page.text(M, y, 'Cotización estimada', 22, 'bold');
  page.textRight(R, y + 4, `N.º ${quoteNumber(date)}`, 10, 'bold', C.muted);
  page.textRight(R, y - 10, longDate(date), 10, 'reg', C.muted);
  y -= 30;

  const who = [state.name.trim(), state.company.trim()].filter(Boolean);
  if (who.length) {
    page.text(M, y, 'Para', 9, 'bold', C.muted);
    page.text(M + 34, y, who.join(', '), 11, 'reg');
    y -= 18;
  }
  page.text(M, y, 'Tipo', 9, 'bold', C.muted);
  page.text(M + 34, y, quote.typeLabel, 11, 'reg');
  y -= 24;

  // Tabla de conceptos
  page.text(M, y, 'CONCEPTO', 8.5, 'bold', C.muted);
  page.textRight(R, y, 'MONTO', 8.5, 'bold', C.muted);
  y -= 8;
  page.line(M, y, R, y, C.ink, 1);
  y -= 18;

  const amountCol = 100;
  for (const l of quote.lines) {
    const detailLines = l.detail ? wrap(l.detail, 'reg', 9, R - M - amountCol) : [];
    ensure(16 + detailLines.length * 11 + 12);
    page.text(M, y, l.label, 11, 'bold');
    page.textRight(R, y, formatGs(l.amount), 11, 'reg');
    y -= 14;
    for (const d of detailLines) {
      page.text(M, y, d, 9, 'reg', C.muted);
      y -= 11;
    }
    y -= 2;
    page.line(M, y, R, y);
    y -= 13;
  }

  // Total
  ensure(90);
  y -= 4;
  page.rect(M, y - 14, R - M, 38, C.soft);
  page.rect(M, y - 14, 4, 38, C.green);
  page.text(M + 16, y, 'Total estimado', 13, 'bold');
  page.textRight(R - 14, y, formatGs(quote.total), 16, 'bold');
  y -= 40;
  page.text(M, y, `Plazo estimado: ${quote.days} días hábiles desde que tengo el material.`, 10.5, 'reg');
  y -= 16;
  if (quote.monthly > 0) {
    for (const part of wrap(`${maintenance.label} (opcional): ${formatGs(quote.monthly)} por mes. ${maintenance.desc}`, 'reg', 10.5, R - M)) {
      page.text(M, y, part, 10.5, 'reg');
      y -= 14;
    }
  }

  // Notas
  y -= 8;
  ensure(20 + quoteNotes.length * 17);
  page.text(M, y, 'NOTAS', 8.5, 'bold', C.muted);
  y -= 16;
  for (const note of quoteNotes) {
    for (const [i, part] of wrap(note, 'reg', 9.5, R - M - 12).entries()) {
      if (i === 0) page.rect(M, y + 2.5, 3, 3, C.green);
      page.text(M + 12, y, part, 9.5, 'reg', C.muted);
      y -= 13;
    }
    y -= 3;
  }

  // Pie de página en todas las hojas
  pages.forEach((p, i) => {
    p.line(M, 52, R, 52);
    p.text(M, 38, `Para confirmar o ajustar esta cotización: wa.me/${opts.whatsapp} - ${opts.site}`, 8.5, 'reg', C.muted);
    p.textRight(R, 38, `${i + 1} / ${pages.length}`, 8.5, 'reg', C.muted);
  });

  return assemblePdf(pages, { title: `Cotización ${quoteNumber(date)}`, author: 'Osmar Bogarín', creator: opts.site }, W, H);
}
