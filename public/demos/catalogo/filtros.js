// Búsqueda y filtros del catálogo. filtrar() es pura; conectarFiltros() la une a un formulario y
// guarda lo elegido en la URL, así el resultado se puede compartir y "Atrás" funciona.
                                           

/** Minúsculas y sin tildes: "Camión" se encuentra con "camion". La ñ se trata como n. */
export const normalizar = (t        ) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();

                                                                                                                                                

export function filtrar(lista            , f         )             {
  const palabras = normalizar(f.q ?? '').split(/\s+/).filter(Boolean);
  const visibles = lista.filter((a) => {
    const texto = palabras.length ? normalizar([a.nombre, a.categoria, a.descripcion, ...Object.values(a.datos), ...a.detalles].join(' ')) : '';
    return palabras.every((p) => texto.includes(p))
      && (!f.categoria || a.categoria === f.categoria)
      && (!f.estado || a.estado === f.estado)
      // Con tope de precio, lo que está a consultar no se muestra: no se sabe si entra.
      && (!f.precioMax || (a.precio !== null && a.precio <= f.precioMax))
      && Object.entries(f.datos ?? {}).every(([k, v]) => !v || a.datos[k] === v);
  });
  if (f.orden === 'precio' || f.orden === '-precio') {
    const signo = f.orden === 'precio' ? 1 : -1;
    // Sin precio, siempre al final.
    visibles.sort((a, b) => (a.precio === null ? 1 : 0) - (b.precio === null ? 1 : 0) || signo * ((a.precio ?? 0) - (b.precio ?? 0)));
  }
  return visibles;
}

/** Valores para armar un <select>: valoresDe(lista, 'Caja') -> ["Automática", "Mecánica"]. */
export const valoresDe = (lista            , dato        ) =>
  [...new Set(lista.map((a) => (dato === 'categoria' ? a.categoria : a.datos[dato])).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'));

/**
 * El formulario usa los nombres q, categoria, estado, precioMax, orden y "dato:Caja".
 * Muestra u oculta los elementos [data-id] que ya están en la página y los reordena.
 */
export function conectarFiltros(form                 , contenedor             , lista            , aviso              ) {
  const original = lista.map((a) => a.id);
  const aplicar = (guardar         ) => {
    const pares = [...new FormData(form)].filter((p)                        => typeof p[1] === 'string' && p[1].trim() !== '');
    const v = Object.fromEntries(pares);
    const ids = filtrar(lista, {
      q: v.q, categoria: v.categoria, estado: v.estado, orden: v.orden, precioMax: Number(v.precioMax) || undefined,
      datos: Object.fromEntries(pares.filter(([k]) => k.startsWith('dato:')).map(([k, x]) => [k.slice(5), x])),
    }).map((a) => a.id);
    const elementos = new Map([...contenedor.querySelectorAll             ('[data-id]')].map((e) => [e.dataset.id , e]));
    const visibles = new Set(ids);
    [...ids, ...original.filter((id) => !visibles.has(id))].forEach((id) => {
      const e = elementos.get(id);
      if (e) { e.hidden = !visibles.has(id); contenedor.append(e); }
    });
    if (aviso) aviso.textContent = ids.length ? `${ids.length} ${ids.length === 1 ? 'resultado' : 'resultados'}` : 'No hay resultados con esos filtros.';
    if (guardar) {
      const q = new URLSearchParams(pares).toString();
      history.replaceState(history.state, '', `${location.pathname}${q ? `?${q}` : ''}${location.hash}`);
    }
  };
  new URLSearchParams(location.search).forEach((valor, nombre) => {
    const campo = form.elements.namedItem(nombre);
    if (campo instanceof HTMLInputElement || campo instanceof HTMLSelectElement) campo.value = valor;
  });
  form.addEventListener('submit', (e) => e.preventDefault());
  form.addEventListener('input', () => aplicar(true));
  form.addEventListener('reset', () => setTimeout(() => aplicar(true)));
  aplicar(false);
}
