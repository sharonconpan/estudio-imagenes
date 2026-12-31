# Estudio de imágenes

Editor básico de imágenes que funciona en el navegador. Las fotos no salen de tu equipo.

![Editor con una foto abierta](docs/capturas/editor.png)

| Filtros | Recorte |
|---|---|
| ![Panel de filtros con miniaturas](docs/capturas/filtros.png) | ![Recorte con proporciones](docs/capturas/recorte.png) |

<details>
<summary>Pantalla inicial</summary>

![Pantalla inicial](docs/capturas/inicio.png)

</details>

**Tecnologías:** React, TypeScript, Vite, Canvas y File System Access API.

## Requisitos

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/) 22.12 o superior
- Chrome o Edge

## Primera instalación

```bash
git clone https://github.com/sharonconpan/estudio-imagenes.git
cd estudio-imagenes
npm install
npm run dev
```

La app se abre en el navegador, normalmente en http://localhost:5173.

## Ejecutar después

Con el proyecto ya clonado e instalado, dentro de su carpeta:

```bash
npm run dev
```

Para detenerla, pulsa `Ctrl+C`. Si actualizaste el código con `git pull`, ejecuta antes `npm install`.

Otros comandos: `npm test` (pruebas) y `npm run build` (compilación).

## Funciones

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
