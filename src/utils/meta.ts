const MAX_TITULO = 65;
const MAX_DESCRIPCION = 160;

/** Título de la pestaña. Suma el nombre solo si entra en lo que muestra Google. */
export function tituloPagina(title: string): string {
  const completo = `${title} | Osmar Bogarín`;
  return completo.length <= MAX_TITULO ? completo : title;
}

/** Acorta la descripción para buscadores en una palabra completa. El texto de la página no cambia. */
export function descripcionMeta(texto: string): string {
  const limpio = texto.replace(/\s+/g, ' ').trim();
  if (limpio.length <= MAX_DESCRIPCION) return limpio;
  const corte = limpio.slice(0, MAX_DESCRIPCION - 1);
  return `${corte.slice(0, corte.lastIndexOf(' ')).replace(/( (y|e|o|de|del|la|el|los|las|un|una|en|con|por|para|a|al|su|sus|que|entre|sobre|desde|hacia))+$/i, '').replace(/[\s,;:.]+$/, '')}…`;
}
