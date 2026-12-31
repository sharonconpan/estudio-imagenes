import { applyAdjustments } from './adjust';
import type { Edit } from './edit';

type Color = [number, number, number];
const luma = (r: number, g: number, b: number) => 0.2126 * r + 0.7152 * g + 0.0722 * b;
const gray = (v: number): Color => [v, v, v];

const transforms = {
  sepia: (r: number, g: number, b: number): Color => [
    0.393 * r + 0.769 * g + 0.189 * b,
    0.349 * r + 0.686 * g + 0.168 * b,
    0.272 * r + 0.534 * g + 0.131 * b,
  ],
  monoSoft: (r: number, g: number, b: number): Color => gray((luma(r, g, b) - 128) * 0.85 + 140),
  monoStrong: (r: number, g: number, b: number): Color => gray((luma(r, g, b) - 128) * 1.45 + 128),
  // Menos color y negros levantados.
  fade: (r: number, g: number, b: number): Color => {
    const l = luma(r, g, b);
    const wash = (c: number) => (l + (c - l) * 0.7) * 0.75 + 45;
    return [wash(r), wash(g), wash(b)];
  },
  // Sombras hacia el verde azulado y luces hacia el naranja.
  cinema: (r: number, g: number, b: number): Color => {
    const tone = luma(r, g, b) / 255 - 0.5;
    const contrast = (c: number) => (c - 128) * 1.1 + 128;
    return [contrast(r) + tone * 40, contrast(g) + tone * 8, contrast(b) - tone * 45];
  },
  invert: (r: number, g: number, b: number): Color => [255 - r, 255 - g, 255 - b],
};

export type FilterId = keyof typeof transforms;

export const FILTERS: { id: FilterId; name: string }[] = [
  { id: 'sepia', name: 'Sepia' },
  { id: 'monoSoft', name: 'B/N suave' },
  { id: 'monoStrong', name: 'B/N intenso' },
  { id: 'fade', name: 'Desvanecido' },
  { id: 'cinema', name: 'Cine' },
  { id: 'invert', name: 'Invertir' },
];

/** Mezcla el filtro con los píxeles de partida según la intensidad, de 0 a 100. */
export function applyFilter(data: Uint8ClampedArray, id: FilterId, intensity: number): void {
  const transform = transforms[id];
  const amount = intensity / 100;
  for (let i = 0; i < data.length; i += 4) {
    const color = transform(data[i], data[i + 1], data[i + 2]);
    for (let c = 0; c < 3; c++) data[i + c] += (color[c] - data[i + c]) * amount;
  }
}

/** Oscurece hacia las esquinas; amount va de 0 a 100. Se ve igual a cualquier tamaño. */
export function applyVignette(data: Uint8ClampedArray, width: number, height: number, amount: number): void {
  const strength = (amount / 100) * 0.85;
  for (let y = 0; y < height; y++) {
    const ny = ((y + 0.5) / height) * 2 - 1;
    for (let x = 0; x < width; x++) {
      const nx = ((x + 0.5) / width) * 2 - 1;
      // Distancia al centro: 0 en el centro, 1 en las esquinas.
      const t = Math.max(0, (Math.sqrt((nx * nx + ny * ny) / 2) - 0.3) / 0.7);
      const factor = 1 - strength * t * t * (3 - 2 * t);
      const i = (y * width + x) * 4;
      data[i] *= factor;
      data[i + 1] *= factor;
      data[i + 2] *= factor;
    }
  }
}

/** Todo lo que cambia el color, en orden: ajustes, filtro y viñeta. */
export function applyColors(data: Uint8ClampedArray, width: number, height: number, edit: Edit): void {
  applyAdjustments(data, edit);
  if (edit.filter) applyFilter(data, edit.filter, edit.intensity);
  if (edit.vignette) applyVignette(data, width, height, edit.vignette);
}
