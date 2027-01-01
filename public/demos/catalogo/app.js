import { conectarFiltros } from './filtros.js';
const leer = (id) => JSON.parse(document.getElementById(id)?.textContent ?? 'null');
const negocio = leer('negocio'), lista = leer('lista');
const gs = (n) => `Gs. ${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`;

const form = document.querySelector('.filtros');
if (form && lista) {
  const grilla = document.querySelector('.grilla');
  conectarFiltros(form, grilla, lista, document.querySelector('.cuenta'));
  const mostrar = form.querySelector('.mostrar');
  const plegar = (abierto) => { form.classList.toggle('abierto', abierto); mostrar.setAttribute('aria-expanded', abierto); };
  mostrar.addEventListener('click', () => plegar(!form.classList.contains('abierto')));
  // Si se llega con filtros elegidos (enlace compartido), se ven.
  plegar([...form.querySelectorAll('select')].some((s) => s.value));
  const vacio = document.querySelector('.sin-resultados');
  const mirar = () => { vacio.hidden = !!grilla.querySelector('[data-id]:not([hidden])'); };
  new MutationObserver(mirar).observe(grilla, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
  mirar();
}

// Las categorías como botones a la vista. Mandan sobre la lista del formulario, que es la que filtra.
const categorias = document.querySelector('.categorias');
if (form && categorias) {
  const lista = form.elements.categoria, marcar = () => categorias.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.categoria === lista.value));
  categorias.hidden = false; form.classList.add('con-categorias');
  categorias.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; lista.value = b.dataset.categoria; lista.dispatchEvent(new Event('input', { bubbles: true })); lista.dispatchEvent(new Event('change', { bubbles: true })); marcar(); });
  form.addEventListener('change', marcar); form.addEventListener('reset', () => setTimeout(marcar)); marcar();
}

const compartir = document.querySelector('.compartir');
if (compartir && navigator.share) {
  compartir.hidden = false;
  compartir.addEventListener('click', () => navigator.share({ title: document.title, url: location.href }).catch(() => {}));
}

if (negocio.modo === 'pedido') {
  const CLAVE = `pedido:${negocio.nombre}`;
  let pedido = [];
  // Datos guardados de otra versión o bloqueados: se empieza de cero.
  try { const g = JSON.parse(localStorage.getItem(CLAVE)); if (Array.isArray(g)) pedido = g.filter((p) => p?.id && p.nombre && p.cantidad > 0); } catch {}
  const abrir = document.querySelector('.ver-pedido'), dialogo = document.querySelector('.pedido');
  const ul = dialogo.querySelector('ul'), total = dialogo.querySelector('.total'), enviar = dialogo.querySelector('a.boton');
  const crear = (tag, props) => Object.assign(document.createElement(tag), props);

  function pintar(foco) {
    try { localStorage.setItem(CLAVE, JSON.stringify(pedido)); } catch {}
    const unidades = pedido.reduce((s, p) => s + p.cantidad, 0);
    abrir.hidden = !unidades;
    const llevan = pedido.reduce((s, p) => s + (p.precio ?? 0) * p.cantidad, 0);
    abrir.replaceChildren(crear('span', { textContent: `Ver pedido (${unidades})` }), crear('b', { textContent: llevan ? gs(llevan) : '' }));
    document.querySelectorAll('[data-sumar]').forEach((b) => {
      const p = pedido.find((x) => x.id === b.dataset.sumar);
      b.classList.toggle('lleva', !!p); b.replaceChildren(p ? `Agregado: ${p.cantidad}` : 'Agregar', crear('span', { className: 'oculto', textContent: p ? `. Agregar otro ${b.dataset.nombre}` : ` ${b.dataset.nombre} al pedido` }));
    });
    ul.replaceChildren(...pedido.map((p) => {
      const li = crear('li', {}), menos = crear('button', { type: 'button', textContent: '−', className: 'secundario' }), mas = crear('button', { type: 'button', textContent: '+', className: 'secundario' });
      menos.setAttribute('aria-label', `Quitar uno de ${p.nombre}`); mas.setAttribute('aria-label', `Agregar uno de ${p.nombre}`);
      menos.dataset.b = `-${p.id}`; mas.dataset.b = `+${p.id}`;
      menos.onclick = () => { p.cantidad--; pedido = pedido.filter((x) => x.cantidad > 0); pintar(menos.dataset.b); };
      mas.onclick = () => { p.cantidad = Math.min(999, p.cantidad + 1); pintar(mas.dataset.b); };
      li.append(crear('span', { textContent: p.nombre, className: 'que' }), crear('span', { textContent: p.precio ? gs(p.precio * p.cantidad) : 'A consultar', className: 'cuanto' }), menos, crear('output', { textContent: p.cantidad }), mas);
      return li;
    }));
    const suma = pedido.reduce((s, p) => s + (p.precio ?? 0) * p.cantidad, 0), faltan = pedido.some((p) => !p.precio);
    total.textContent = suma ? `Total estimado: ${gs(suma)}${faltan ? ' más lo que está a consultar' : ''}` : '';
    enviar.href = `https://wa.me/${negocio.whatsapp}?text=${encodeURIComponent(`Hola, quiero hacer este pedido:\n${pedido.map((p) => `${p.cantidad} x ${p.nombre}${p.precio ? ` (${gs(p.precio)} c/u)` : ''}`).join('\n')}${total.textContent ? `\n${total.textContent}` : ''}`)}`;
    if (!unidades) dialogo.close();
    else if (foco) (ul.querySelector(`[data-b="${CSS.escape(foco)}"]`) ?? ul.querySelector('button')).focus(); // al redibujar no se pierde el foco
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-sumar]');
    if (!b) return;
    const ya = pedido.find((p) => p.id === b.dataset.sumar), precio = Number(b.dataset.precio) || null;
    if (ya) { ya.cantidad = Math.min(999, ya.cantidad + 1); ya.precio = precio; } else pedido.push({ id: b.dataset.sumar, nombre: b.dataset.nombre, precio, cantidad: 1 });
    pintar();
  });
  abrir.addEventListener('click', () => dialogo.showModal());
  dialogo.addEventListener('click', (e) => { if (e.target === dialogo) dialogo.close(); });
  pintar();
}
