import fs from 'node:fs';
import path from 'node:path';
import { withBase } from './paths';

/**
 * srcset para capturas de proyectos (public/projects/*.webp). Si existe la versión
 * reducida "-800.webp" junto al original, el navegador elige la que necesita según
 * el ancho en pantalla. Si no existe, devuelve solo el original.
 * Para crear la versión reducida de una captura nueva: 800 px de ancho, WebP calidad 80.
 */
export function thumbSrcset(src: string): string | undefined {
  if (!src.endsWith('.webp')) return undefined;
  const small = src.replace(/\.webp$/, '-800.webp');
  const onDisk = path.join(process.cwd(), 'public', small.replace(/^\//, ''));
  if (!fs.existsSync(onDisk)) return undefined;
  return `${withBase(small)} 800w, ${withBase(src)} 1672w`;
}

/** sizes para la tarjeta de proyecto (grilla de 1, 2 o 3 columnas). */
export const CARD_SIZES = '(min-width: 1024px) 340px, (min-width: 768px) 45vw, calc(100vw - 6rem)';
/** sizes para el proyecto destacado (mitad del ancho en escritorio). */
export const FEATURED_SIZES = '(min-width: 1024px) 580px, (min-width: 768px) 50vw, calc(100vw - 6rem)';
