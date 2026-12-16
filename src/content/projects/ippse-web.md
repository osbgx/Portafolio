---
title: "Sitio institucional y publicación de informes técnicos"
client: "IPPSE"
description: "Sitio institucional del Instituto de Profesionales Paraguayos del Sector Eléctrico, desarrollado en Astro con contenido editable desde GitHub, buscador, boletín por email con doble confirmación y publicación automática en cPanel."
category: "Desarrollo Web"
type: "freelance"
date: 2026-12-06
tags: ["Astro", "Tailwind", "Pagefind", "PHP", "GitHub Actions", "SEO", "Accesibilidad", "TypeScript", "JavaScript", "HTML5", "CSS3"]
pages: ["web"]
featuredIn: ["web"]
featured: false
url: "https://ippse.org.py"
images:
  - label: "Página principal"
    color: "#1E3A8A"
    src: "/projects/ippse-web-home.webp"
---

## Resumen
Desarrollé el sitio institucional de **[ippse.org.py](https://ippse.org.py)**, el Instituto de Profesionales Paraguayos del Sector Eléctrico. El sitio publica informes técnicos, comunicados de prensa y documentos institucionales, y permite que el propio instituto cargue contenido sin intervención técnica.

## Alcance del proyecto
- Páginas institucionales, informes y publicaciones, prensa, socios, glosario, preguntas frecuentes y contacto.
- Contenido en Markdown en un repositorio de GitHub separado, con validación automática y mensajes de error en lenguaje simple.
- Buscador interno con **Pagefind** y visor de documentos.
- Fórmulas matemáticas con **KaTeX** en los informes técnicos.
- Boletín por email con doble confirmación y envío por SMTP desde el hosting, con cupo horario.
- Feeds RSS, calendario `.ics`, imágenes Open Graph generadas en el build y `llms.txt`.
- Versiones en inglés y portugués.

## Infraestructura y publicación
- Build y despliegue con **GitHub Actions** a cPanel por FTPS.
- Revisión diaria que solo recompila cuando cambia el repositorio de contenido.
- `.htaccess` endurecido y credenciales guardadas solo en secretos de GitHub.

## Tecnologías
- Astro
- Tailwind CSS
- Pagefind
- KaTeX
- PHP (formularios y boletín)
- GitHub Actions
