# Runbook — Contenido (Blog y Proyectos)

## Objetivo
Crear y mantener entradas en Markdown con Content Collections.

## Estructura

```
src/content.config.ts
src/content/
├── blog/
└── projects/
public/projects/        # capturas de proyectos (webp)
```

## Esquemas (Zod)

Definidos en `src/content.config.ts`.

**Blog:** `title`, `description`, `date`, `kind?` (`case-study`), `relatedProject?` (id del proyecto), `tags`, `draft`.

**Projects:**

| Campo | Uso |
|---|---|
| `title`, `description`, `category`, `date` | Obligatorios. |
| `client` | Nombre del cliente, se muestra sobre el título. |
| `type` | `empleado`, `freelance` o `hobby`. |
| `tags` | Las 3 primeras se ven en la tarjeta. |
| `pages` | Páginas temáticas donde se lista (`web`, `data`, `movil`, `consultoria`). |
| `featuredIn` | Páginas donde se destaca (`index`, `web`, `data`, `consultoria`, `movil`). |
| `featured` | Destacado en `/proyectos`. |
| `hidden` | Subproyecto: no se lista ni muestra imágenes. |
| `url` | Sitio publicado; agrega el botón «Ver el sitio publicado». |
| `images[]` | `label`, `color` (hex de respaldo) y `src` (`/proyectos/archivo.webp`). |

## Crear un post

1. Crear `src/content/blog/mi-post.md`.
2. Frontmatter de ejemplo:

```yaml
---
title: "Título del post"
description: "Resumen para SEO y listados"
date: 2026-05-07
tags: ["data", "astro"]
image: "/images/post.webp"
---
```

3. Escribir el cuerpo en Markdown.

El listado en `/blog` muestra 6 posts por página, con buscador; la paginación y la búsqueda funcionan en el navegador y quedan en la URL (`/blog?page=2`, `/blog?q=sql`).

## Crear un proyecto

1. Crear `src/content/projects/cliente-proyecto.md` (el nombre del archivo es la URL).
2. Frontmatter de ejemplo:

```yaml
---
title: "Diseño y desarrollo del sitio web"
client: "Cliente"
description: "Resumen para tarjetas y SEO"
category: "Desarrollo Web"
type: "freelance"
date: 2026-12-06
tags: ["Astro", "Tailwind"]
pages: ["web"]
featuredIn: ["web"]
url: "https://cliente.com.py"
images:
  - label: "Página principal"
    color: "#1E3A8A"
    src: "/projects/cliente-web-home.webp"
---
```

3. Captura: solo el hero del sitio. Medir dónde termina el hero (alto H) y usar una ventana de (H × 16/9) × H a 2x, para que la imagen sea 16:9 y no corte la sección siguiente. Redimensionar a 1672×940 y guardar en webp calidad 80 (objetivo: menos de 200 KB).

Listado en `/proyectos`; detalle en `/proyectos/cliente-proyecto`. En `/web` aparece el más reciente de `pages: ["web"]` más los que tienen `featuredIn: ["web"]`.

## Validación

- Astro valida al dev/build; errores de esquema aparecen en consola.
- `date` debe ser fecha válida (no string entre comillas con formato ambiguo).

## RSS

Los posts del blog se incluyen en `/rss.xml` (`src/pages/rss.xml.js`).

## Debug

- Revisar slug del archivo (ruta URL).
- Comprobar rutas de imágenes en `public/`.
- Si no aparece en listado, verificar que el frontmatter pase Zod.
