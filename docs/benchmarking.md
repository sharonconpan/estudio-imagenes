# Benchmarking y plan de la fase 2

Fecha: 31/12/2026. Basado en fuentes públicas; no se probaron los productos.

## Referentes

| Editor | Enfoque según las fuentes | Qué tomar |
|---|---|---|
| [Photopea](https://maketecheasier.com/best-online-photo-editors/) | Avanzado: capas, máscaras, RAW, histograma | Histograma. Capas y RAW quedan fuera |
| [Polarr](https://maketecheasier.com/best-online-photo-editors/) | Corrección de color accesible, histograma, ajustes automáticos | Panel simple, histograma, auto-mejora |
| [Pixlr](https://maketecheasier.com/best-online-photo-editors/) | Dos versiones: avanzada y básica | Mantener la interfaz básica |
| [Lightroom web](https://helpx.adobe.com/au/lightroom-cc/using/lightroom-web.chromeless.html) | Organizar, recortar, ajustar y usar preajustes | Recorte, preajustes, flujo por carpeta |
| [Lightroom](https://adobe.com/cc-shared/fragments/products/photoshop-lightroom/features/tabs) | Copiar ajustes entre fotos y editar por lotes | Copiar/pegar ajustes, exportar en lote |

## Alcance (sin librerías nuevas)

| Orden | Rama | Entrega | Esfuerzo |
|---|---|---|---|
| 1 | `feature/ui-rediseno` | Paneles agrupados, iconos SVG, zoom, arrastrar carpeta, atajos | Medio |
| 2 | `feature/preajustes` | Filtros de un clic | Bajo |
| 3 | `feature/recorte` | Recorte libre, 1:1, 4:5, 16:9 | Medio |
| 4 | `feature/historial` | Deshacer y rehacer | Bajo |
| 5 | `feature/histograma` | Histograma y auto-mejora | Medio |
| 6 | `feature/lote` | Copiar ajustes y exportar varias fotos | Medio |

Fuera de alcance: capas, máscaras, RAW y funciones de IA.

## Flujo de trabajo

- Cada `feature/*` nace de `develop` y vuelve con un Pull Request.
- Commits pequeños: `feat:`, `fix:`, `style:`, `docs:`, `test:`.
- Al cerrar la fase: `develop` → `main`, etiqueta `v0.2.0`.

## Para el portafolio

Capturas o GIF en el README, demo publicada y repositorio público (revisar antes que no haya datos sensibles).
