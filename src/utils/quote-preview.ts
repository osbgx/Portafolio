// Vista previa del sitio que se arma a medida que el cliente responde el cotizador.
// Solo usa clases fijas y datos del formulario que no escribe el usuario, así que es seguro como HTML.
import type { QuoteState } from './quote';

const lines = (n: number, widths = ['90%', '75%', '60%']) =>
  Array.from({ length: n }, (_, i) => `<i class="pv-line" style="width:${widths[i % widths.length]}"></i>`).join('');

const block = (key: string, inner: string, cls = '', label = '') =>
  `<div class="pv-block ${cls}" data-k="${key}">${label ? `<span class="pv-label">${label}</span>` : ''}${inner}</div>`;

const sectionKinds = [
  () => `<div class="pv-cols">${'<i class="pv-card"></i>'.repeat(3)}</div>`,
  () => `<div class="pv-split"><div>${lines(3)}</div><i class="pv-img"></i></div>`,
  () => `<div class="pv-quote"><i class="pv-avatar"></i><div>${lines(2, ['85%', '55%'])}</div></div>`,
  () => `<div class="pv-split"><i class="pv-img"></i><div>${lines(3, ['70%', '90%', '50%'])}</div></div>`,
];

export function previewHtml(state: QuoteState) {
  const has = (f: string) => state.features.includes(f);
  const navCount = state.type === 'institucional' ? Math.min(state.units, 7) : 3;
  const nav = Array.from({ length: navCount }, (_, i) => `<i class="${i === 0 ? 'on' : ''}"></i>`).join('');

  const header = `<div class="pv-header" data-k="header">
    <i class="pv-logo"></i>
    <span class="pv-nav">${nav}</span>
    ${has('buscador') ? '<i class="pv-search" data-k="search"></i>' : ''}
    ${has('idioma') ? '<b class="pv-lang" data-k="lang">ES | EN</b>' : ''}
  </div>`;

  const blocks: string[] = [];
  blocks.push(block('hero', `${lines(2, ['70%', '45%'])}<i class="pv-btn"></i>`, 'pv-hero'));

  if (state.type === 'catalogo') {
    const shown = Math.min(state.units, 16);
    const products = Array.from({ length: shown }, (_, i) => `<span class="pv-product" data-k="p${i}"><i></i><i class="pv-line"></i><b></b></span>`).join('');
    blocks.push(block('filters', '<div class="pv-chips"><i class="on"></i><i></i><i></i><i></i></div>', 'pv-flat'));
    blocks.push(block('products', `<div class="pv-products">${products}</div>${state.units > shown ? `<p class="pv-more">+${state.units - shown} productos</p>` : ''}`, '', 'Productos'));
  } else {
    // En la landing cada sección es un bloque; en el sitio de varias páginas se muestra la portada.
    const sections = state.type === 'landing' ? Math.max(0, state.units - 2) : 3;
    for (let i = 0; i < sections; i++) blocks.push(block(`s${i}`, sectionKinds[i % sectionKinds.length]()));
  }

  if (has('galeria')) blocks.push(block('galeria', `<div class="pv-gallery">${'<i></i>'.repeat(8)}</div>`, '', 'Galería'));
  if (has('blog')) blocks.push(block('blog', Array.from({ length: 3 }, () => `<div class="pv-news"><i class="pv-thumb"></i><div>${lines(2, ['80%', '50%'])}</div></div>`).join(''), '', 'Novedades'));
  if (has('boletin')) blocks.push(block('boletin', '<div class="pv-subscribe"><i class="pv-input"></i><i class="pv-btn"></i></div>', 'pv-tint', 'Suscribite'));
  blocks.push(block('contacto', `<div class="pv-contact"><div><i class="pv-input"></i><i class="pv-input"></i><i class="pv-input tall"></i><i class="pv-btn"></i></div><i class="pv-map"><b></b></i></div>`, '', 'Contacto, mapa y horarios'));

  const footer = `<div class="pv-footer" data-k="footer"><i class="pv-logo dim"></i><span>${'<i></i>'.repeat(4)}</span></div>`;
  const badge = state.type === 'institucional' ? `<span class="pv-badge">${state.units} páginas</span>` : '';
  const stats = has('estadisticas') ? '<span class="pv-stats" data-k="stats"><i></i><i></i><i></i><i></i></span>' : '';

  return `<div class="pv-page${has('animaciones') ? ' pv-animated' : ''}">${header}${blocks.join('')}${footer}</div>${badge}${stats}<i class="pv-wa" title="WhatsApp"></i>`;
}

const seen = new WeakMap<Element, Set<string>>();

/** Dibuja la vista previa, anima solo los bloques nuevos y escala la página para que entre entera. */
export function renderPreview(viewport: HTMLElement, state: QuoteState) {
  const before = seen.get(viewport);
  viewport.innerHTML = previewHtml(state);
  const now = new Set<string>();
  viewport.querySelectorAll<HTMLElement>('[data-k]').forEach((el) => {
    const k = el.dataset.k!;
    now.add(k);
    if (before && !before.has(k)) el.classList.add('pv-in');
  });
  seen.set(viewport, now);

  // La página se dibuja con un ancho fijo y se achica hasta entrar entera en la ventana.
  const page = viewport.querySelector<HTMLElement>('.pv-page')!;
  const PAGE_W = 340;
  page.style.width = `${PAGE_W}px`;
  const scale = Math.min(viewport.clientWidth / PAGE_W, viewport.clientHeight / page.scrollHeight);
  const offset = Math.max(0, (viewport.clientWidth - PAGE_W * scale) / 2);
  page.style.transform = `translateX(${offset}px) scale(${scale})`;
}
