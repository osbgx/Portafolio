// Resumen del autodiagnóstico en PDF, generado en el navegador (ver pdf-core).
import { hex, wrap, Page, assemblePdf, longDate } from './pdf-core';
import { diagnosisNumber, type Diagnosis, type DiagnosisState } from './diagnostico';
import { diagnosisNotes } from '../data/autodiagnostico';

const C = {
  ink: hex('#111418'),
  muted: hex('#5b6470'),
  line: hex('#d9dee3'),
  band: hex('#0b0b0c'),
  gold: hex('#EAB308'),
  goldSoft: hex('#fbf3d5'),
  track: hex('#eceff2'),
  white: hex('#ffffff'),
};

export function buildDiagnosisPdf(d: Diagnosis, state: DiagnosisState, opts: { whatsapp: string; site: string; date?: Date }): Blob {
  const date = opts.date ?? new Date();
  const W = 595.28, H = 841.89, M = 48, R = W - M;
  const pages: Page[] = [];
  let page = new Page();
  pages.push(page);
  let y = 0;

  const header = (first: boolean) => {
    const bandH = first ? 92 : 40;
    page.rect(0, H - bandH, W, bandH, C.band);
    page.rect(0, H - bandH - 3, W, 3, C.gold);
    if (first) {
      page.text(M, H - 44, 'Osmar Bogarín', 20, 'bold', C.white);
      page.text(M, H - 64, 'Consultoría de sistemas y procesos', 10.5, 'reg', hex('#a3a3a3'));
      page.textRight(R, H - 44, opts.site, 10.5, 'bold', C.white);
      page.textRight(R, H - 62, `WhatsApp +${opts.whatsapp}`, 10, 'reg', hex('#a3a3a3'));
      y = H - bandH - 44;
    } else {
      page.text(M, H - 26, 'Osmar Bogarín - Autodiagnóstico', 10, 'bold', C.white);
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
  const paragraph = (text: string, size = 10.5, color = C.ink, x = M, width = R - M, lead = size + 3.5) => {
    for (const part of wrap(text, 'reg', size, width)) {
      ensure(lead);
      page.text(x, y, part, size, 'reg', color);
      y -= lead;
    }
  };
  const label = (text: string, keepWith = 30) => {
    ensure(26 + keepWith);
    page.text(M, y, text.toUpperCase(), 8.5, 'bold', C.muted);
    y -= 8;
    page.line(M, y, R, y, C.ink, 1);
    y -= 18;
  };

  header(true);

  page.text(M, y, 'Autodiagnóstico', 22, 'bold');
  page.textRight(R, y + 4, `N.º ${diagnosisNumber(date)}`, 10, 'bold', C.muted);
  page.textRight(R, y - 10, longDate(date), 10, 'reg', C.muted);
  y -= 30;

  const rows: [string, string][] = [
    ['Para', [state.name.trim(), state.company.trim()].filter(Boolean).join(', ')],
    ['Rubro', d.industryLabel],
    ['Tamaño', d.sizeLabel],
    ['Sistemas', d.systemsLabel],
    ['Prioridad', d.goalLabel],
    ['Plazo', d.timingLabel],
  ].filter(([, v]) => v) as [string, string][];
  for (const [k, v] of rows) {
    page.text(M, y, k, 9, 'bold', C.muted);
    page.text(M + 62, y, v, 11, 'reg');
    y -= 16;
  }
  y -= 10;

  // Margen de mejora
  page.rect(M, y - 22, R - M, 44, C.goldSoft);
  page.rect(M, y - 22, 4, 44, C.gold);
  page.text(M + 16, y + 3, 'Margen de mejora', 13, 'bold');
  page.text(M + 16, y - 12, d.marginLabel, 10, 'reg', C.muted);
  page.textRight(R - 14, y - 6, `${d.margin} %`, 20, 'bold');
  y -= 50;

  // Barras por área
  label('Cuánto pesa cada área');
  const barX = M + 230, barW = R - barX - 40;
  for (const s of d.scores) {
    ensure(18);
    page.text(M, y, s.area.label, 10, s.score >= 25 ? 'bold' : 'reg', s.score >= 25 ? C.ink : C.muted);
    page.rect(barX, y - 1, barW, 7, C.track);
    if (s.score > 0) page.rect(barX, y - 1, barW * s.score / 100, 7, C.gold);
    page.textRight(R, y, `${s.score} %`, 10, 'bold', s.score >= 25 ? C.ink : C.muted);
    y -= 18;
  }
  y -= 8;

  // Recomendaciones
  label(d.top.length ? 'Por dónde empezaría' : 'Resultado');
  if (!d.top.length) {
    paragraph('Según tus respuestas, no hay un área que pese mucho más que las otras. Si igual hay algo que te preocupa, contámelo y lo vemos.');
  }
  d.top.forEach((t, i) => {
    ensure(70);
    page.text(M, y, `${i + 1}. ${t.area.label}`, 12.5, 'bold');
    page.textRight(R, y, `${t.score} %`, 11, 'bold', C.muted);
    y -= 16;
    paragraph(t.area.summary, 10, C.muted);
    y -= 2;
    for (const a of t.area.actions) {
      const parts = wrap(a, 'reg', 10, R - M - 14);
      ensure(parts.length * 13.5);
      page.rect(M, y + 2.5, 3, 3, C.gold);
      for (const part of parts) { page.text(M + 12, y, part, 10, 'reg'); y -= 13.5; }
    }
    if (t.area.example) {
      ensure(14);
      page.text(M + 12, y, `Ejemplo: ${t.area.example.label} (${opts.site}/proyectos/${t.area.example.id})`, 8.5, 'reg', C.muted);
      y -= 13;
    }
    y -= 10;
  });

  if (d.frequent.length) {
    label('Lo que respondiste que pasa seguido', d.frequent.length * 13.5);
    for (const f of d.frequent) {
      const parts = wrap(f.replace(/^¿|\?$/g, ''), 'reg', 10, R - M - 14);
      ensure(parts.length * 13.5);
      page.rect(M, y + 2.5, 3, 3, C.gold);
      for (const part of parts) { page.text(M + 12, y, part, 10, 'reg'); y -= 13.5; }
    }
    y -= 8;
  }

  label('Notas', 50);
  for (const note of diagnosisNotes) {
    const parts = wrap(note, 'reg', 9.5, R - M - 12);
    ensure(parts.length * 13 + 3);
    page.rect(M, y + 2.5, 3, 3, C.gold);
    for (const part of parts) { page.text(M + 12, y, part, 9.5, 'reg', C.muted); y -= 13; }
    y -= 3;
  }

  pages.forEach((p, i) => {
    p.line(M, 52, R, 52, C.line);
    p.text(M, 38, `Para hablar de tu caso: wa.me/${opts.whatsapp} - ${opts.site}`, 8.5, 'reg', C.muted);
    p.textRight(R, 38, `${i + 1} / ${pages.length}`, 8.5, 'reg', C.muted);
  });

  return assemblePdf(pages, { title: `Autodiagnóstico ${diagnosisNumber(date)}`, author: 'Osmar Bogarín', creator: opts.site }, W, H);
}
