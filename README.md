# Estudio de imágenes

Editor básico de imágenes que funciona en el navegador. Las fotos no salen de tu equipo.

## Uso

```bash
npm install
npm run dev
```

Requiere Chrome o Edge (File System Access API).

- **Abrir carpeta**: carga las imágenes, incluidas las subcarpetas, y detecta las nuevas. También se puede arrastrar y soltar la carpeta en la ventana.
- Ajustes: exposición, contraste, saturación, temperatura y giro.
- **Recorte**: libre, 1:1, 4:5 y 16:9. El marco se arrastra entero o por las esquinas; aplicar, o cancelar con `Esc`. La proporción se mide sobre la foto tal como se ve.
- **Espejo**: voltea en horizontal o vertical lo que se ve, con cualquier giro y recorte.
- **Preajustes** de un clic; "Original" quita los ajustes, el filtro y la viñeta, y conserva el giro, el espejo y el recorte.
- **Filtros**: sepia, blanco y negro suave o intenso, desvanecido, cine e invertir, con intensidad regulable, además de viñeta. Cada preajuste y filtro muestra una miniatura de la foto actual.
- **Deshacer y rehacer** por foto, con botones o `Ctrl+Z`, `Ctrl+Y` y `Ctrl+Shift+Z`. Arrastrar un deslizador cuenta como un solo paso.
- **Histograma** en vivo de los canales rojo, verde y azul.
- **Auto**: calcula exposición y contraste a partir de la foto original.
- **Zoom**: ajustar, 100 %, acercar y alejar, con desplazamiento.
- Atajos: flechas izquierda y derecha cambian de foto, `R` gira, `0` restablece, `\` (mantener) muestra el original, `+` y `-` cambian el zoom.
- **Exportar**: guarda un JPG en `editadas/`. Los originales no se modifican.
- **Lote**: marca fotos en la lista (o **Seleccionar todas**) para pegarles los ajustes copiados o exportarlas una tras otra, sin sobrescribir archivos. **Aplicar a todas** lleva los ajustes de la foto actual a todas en un clic. Copiar incluye preajuste, ajustes, filtro y viñeta, y el espejo si se marca **Incluir espejo**; nunca el recorte ni el giro.

## Ramas

- `main`: versiones estables.
- `develop`: integración.
- `feature/*`: una por funcionalidad, a partir de `develop`.

Commits con el formato [Conventional Commits](https://www.conventionalcommits.org/).
