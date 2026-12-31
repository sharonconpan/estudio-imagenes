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
- **Preajustes** de un clic; "Original" quita los ajustes y conserva el giro.
- **Deshacer y rehacer** por foto, con botones o `Ctrl+Z`, `Ctrl+Y` y `Ctrl+Shift+Z`. Arrastrar un deslizador cuenta como un solo paso.
- **Histograma** en vivo de los canales rojo, verde y azul.
- **Auto**: calcula exposición y contraste a partir de la foto original.
- **Zoom**: ajustar, 100 %, acercar y alejar, con desplazamiento.
- Atajos: flechas izquierda y derecha cambian de foto, `R` gira, `0` restablece, `\` (mantener) muestra el original, `+` y `-` cambian el zoom.
- **Exportar**: guarda un JPG en `editadas/`. Los originales no se modifican.

## Ramas

- `main`: versiones estables.
- `develop`: integración.
- `feature/*`: una por funcionalidad, a partir de `develop`.

Commits con el formato [Conventional Commits](https://www.conventionalcommits.org/).
