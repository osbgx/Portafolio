// Movimiento de las páginas: entrada de secciones y animaciones continuas suaves.
// Solo animan opacity y transform (no fuerzan a redibujar la página), las continuas se
// pausan cuando no están en pantalla y todo se desactiva con "reducir movimiento".

let observers: IntersectionObserver[] = [];

export function initMotion() {
  observers.forEach((o) => o.disconnect());
  observers = [];
  const root = document.documentElement;
  if (!root.classList.contains('mv-js')) return;

  // Títulos y bajadas de cada sección (menos el hero) entran solos.
  document.querySelectorAll<HTMLElement>('main section:not([data-mv-hero]) h2').forEach((h) => {
    h.setAttribute('data-mv-title', '');
    const sub = h.parentElement?.querySelector<HTMLElement>(':scope > p');
    if (sub && !sub.hasAttribute('data-mv')) { sub.setAttribute('data-mv', ''); sub.style.setProperty('--i', '1'); }
  });
  // Los hijos de un grupo entran uno detrás de otro.
  document.querySelectorAll<HTMLElement>('[data-mv-stagger]').forEach((group) => {
    Array.from(group.children).filter((c) => !c.hasAttribute('data-mv-grow')).forEach((child, i) => {
      const el = child as HTMLElement;
      el.setAttribute('data-mv', '');
      el.style.setProperty('--i', String(Math.min(i, 8)));
    });
  });

  const targets = document.querySelectorAll<HTMLElement>('[data-mv], [data-mv-title], [data-mv-grow], [data-mv-count], [data-mv-type]');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('mv-in'));
    return;
  }

  // Un título recortado no tiene área visible, así que para él se observa su contenedor.
  const watched = new Map<Element, HTMLElement>();
  const enter = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = watched.get(e.target) ?? (e.target as HTMLElement);
      enter.unobserve(e.target);
      if (el.hasAttribute('data-mv-count')) { countUp(el); return; }
      if (el.hasAttribute('data-mv-type')) { typeIn(el); return; }
      el.classList.add('mv-in');
      // Al terminar se quitan las marcas, así los efectos al pasar el mouse vuelven a su velocidad normal.
      const delay = Number(el.style.getPropertyValue('--i') || 0) * 90;
      window.setTimeout(() => {
        el.removeAttribute('data-mv');
        el.removeAttribute('data-mv-title');
        el.removeAttribute('data-mv-grow');
        el.classList.remove('mv-in');
      }, (el.hasAttribute('data-mv-grow') ? 1500 : 900) + delay);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  targets.forEach((el) => {
    const target = el.hasAttribute('data-mv-title') && el.parentElement ? el.parentElement : el;
    if (target !== el) watched.set(target, el);
    enter.observe(target);
  });
  observers.push(enter);

  // Las animaciones continuas solo corren mientras se ven.
  const loop = new IntersectionObserver((entries) => {
    entries.forEach((e) => e.target.classList.toggle('mv-running', e.isIntersecting));
  });
  document.querySelectorAll('[data-mv-loop]').forEach((el) => loop.observe(el));
  observers.push(loop);
}

/** Cuenta desde 0 hasta el número del texto (por ejemplo "+20h" o "40%") y deja el texto original al final. */
function countUp(el: HTMLElement) {
  const original = el.textContent ?? '';
  const match = original.match(/^(\D*)(\d+)(.*)$/s);
  if (!match) return;
  const [, prefix, digits, suffix] = match;
  const target = Number(digits);
  const holder = el.closest<HTMLElement>('[style*="--i"]');
  const delay = Number(holder?.style.getPropertyValue('--i') || 0) * 90 + 150;
  const duration = 1300;
  el.textContent = `${prefix}0${suffix}`;
  window.setTimeout(() => {
    const start = performance.now();
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - k, 3);
      el.textContent = k < 1 ? `${prefix}${Math.round(target * eased)}${suffix}` : original;
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, delay);
}

/** Escribe el texto letra por letra, como en una terminal. El texto completo queda para lectores de pantalla. */
function typeIn(el: HTMLElement) {
  if (el.dataset.mvTyped) return;
  el.dataset.mvTyped = '1';
  const text = el.textContent ?? '';
  el.setAttribute('aria-label', text.trim());
  const visible = document.createElement('span');
  visible.setAttribute('aria-hidden', 'true');
  const caret = document.createElement('span');
  caret.className = 'mv-caret';
  caret.setAttribute('aria-hidden', 'true');
  el.replaceChildren(visible, caret);
  const step = Math.max(18, Math.min(45, 700 / text.length));
  let i = 0;
  const tick = () => {
    visible.textContent = text.slice(0, ++i);
    if (i < text.length) window.setTimeout(tick, step);
    else window.setTimeout(() => { el.textContent = text; el.removeAttribute('aria-label'); }, 900);
  };
  window.setTimeout(tick, 120);
}
