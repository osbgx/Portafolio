---
title: "¿Quién es ese Pokémon?"
description: "Juego de fiesta en el navegador para adivinar Pokémon por su silueta, con el celular en la frente o con mímica. Funciona sin conexión y se controla inclinando el teléfono."
category: "Desarrollo Web"
type: "hobby"
date: 2026-12-21
tags: ["Astro", "TypeScript", "JavaScript", "CSS3", "Frontend", "APIs", "Experiencia de Usuario", "Accesibilidad", "SEO", "GitHub Actions"]
featured: false
url: "https://osbgx-dev.github.io/quien-es-ese-pokemon/"
images:
  - label: "Menú del juego"
    color: "#2C519F"
    src: "/projects/quien-es-ese-pokemon-home.webp"
  - label: "Ronda de siluetas"
    color: "#3F83EA"
    src: "/projects/quien-es-ese-pokemon-juego.webp"
  - label: "Revelación"
    color: "#5FA0FF"
    src: "/projects/quien-es-ese-pokemon-revelado.webp"
---

## Resumen
Un juego para jugar en grupo, hecho por gusto. Aparece la silueta de un Pokémon y gana el punto quien diga primero el nombre. También tiene modos con el celular en la frente, preguntas de sí o no y mímica. Se juega desde el navegador, sin instalar nada, en español y en inglés.

Es un proyecto fan sin fines de lucro. Pokémon es marca de Nintendo, Game Freak y Creatures, que no participan del proyecto.

## Alcance del proyecto
- Cinco modos de juego, por jugadores o por equipos, con nombres y orden de turno.
- Filtros por generación, tipo, etapa evolutiva, legendarios e iniciales.
- Control inclinando el teléfono, con el sensor de movimiento y calibración automática, o con toques y flechas del teclado.
- La pantalla no se apaga durante la partida y se bloquea en horizontal donde el navegador lo permite.
- Funciona sin conexión después de la primera visita.
- Interfaz en pixel art con letra Pixelify Sans, el menú en un solo panel y las opciones avanzadas plegadas.
- Sonidos generados en el navegador e íconos pixel art propios, sin recursos de terceros.

## Tecnologías utilizadas
- **Astro** para las páginas estáticas en dos idiomas, con sitemap y datos estructurados.
- **PokeAPI** consultada una sola vez al compilar, guardada en un archivo de unos 60 KB.
- **Service worker** para jugar sin conexión.
- **Web Audio**, **Wake Lock** y **DeviceMotion** para sonido, pantalla y sensor.
- **GitHub Actions** para publicar en GitHub Pages en cada cambio.

## Resultado
- Se abre en segundos y se juega con un solo celular para todo el grupo.
- Código abierto bajo licencia MIT.
