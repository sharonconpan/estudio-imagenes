export interface Size {
  width: number;
  height: number;
}

const STEP = 1.25;
const MIN = 0.1;
const MAX = 8;

/** Escala para que la imagen quepa entera, sin ampliarla. */
export function fitScale(image: Size, view: Size): number {
  return Math.min(1, view.width / image.width, view.height / image.height);
}

export function stepScale(scale: number, direction: 1 | -1, fit: number): number {
  return Math.min(MAX, Math.max(Math.min(MIN, fit), scale * STEP ** direction));
}

/** Lado mayor con el que dibujar: al menos 1600 px y nunca más que el original. */
export function previewSide(image: Size, scale: number): number {
  const long = Math.max(image.width, image.height);
  return Math.min(long, Math.max(1600, Math.ceil(long * scale)));
}
