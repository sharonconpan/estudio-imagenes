import type { Size } from './zoom';

export interface Rect extends Size {
  x: number;
  y: number;
}

/** Esquina del marco: n/s arriba/abajo, w/e izquierda/derecha. */
export type Corner = 'nw' | 'ne' | 'sw' | 'se';

/** Proporciones ofrecidas (ancho / alto) sobre la foto tal como se ve. null es libre. */
export const RATIOS: { label: string; value: number | null }[] = [
  { label: 'Libre', value: null },
  { label: '1:1', value: 1 },
  { label: '4:5', value: 4 / 5 },
  { label: '16:9', value: 16 / 9 },
];

const MIN_SIDE = 16;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

export const fullRect = ({ width, height }: Size): Rect => ({ x: 0, y: 0, width, height });

export const sameRect = (a: Rect | null, b: Rect | null) =>
  a === b || (!!a && !!b && a.x === b.x && a.y === b.y && a.width === b.width && a.height === b.height);

export function rotatedSize({ width, height }: Size, rotation: number): Size {
  return rotation % 180 === 0 ? { width, height } : { width: height, height: width };
}

export interface Orientation {
  rotation: number;
  flipX: boolean;
  flipY: boolean;
}

const mirror = (rect: Rect, image: Size, { flipX, flipY }: Orientation): Rect => ({
  ...rect,
  x: flipX ? image.width - rect.x - rect.width : rect.x,
  y: flipY ? image.height - rect.y - rect.height : rect.y,
});

function turn({ x, y, width, height }: Rect, image: Size, rotation: number): Rect {
  if (rotation === 90) return { x: image.height - y - height, y: x, width: height, height: width };
  if (rotation === 180) return { x: image.width - x - width, y: image.height - y - height, width, height };
  if (rotation === 270) return { x: y, y: image.width - x - width, width: height, height: width };
  return { x, y, width, height };
}

/** Pasa un rectángulo de la foto original a como se ve, volteada y girada. */
export function toView(rect: Rect, image: Size, orientation: Orientation): Rect {
  return turn(mirror(rect, image, orientation), image, orientation.rotation);
}

/** Inversa de toView. */
export function fromView(rect: Rect, image: Size, orientation: Orientation): Rect {
  const { rotation } = orientation;
  return mirror(turn(rect, rotatedSize(image, rotation), (360 - rotation) % 360), image, orientation);
}

/** Ajusta a píxeles enteros dentro de la foto. Devuelve null si la abarca entera. */
export function toCrop(rect: Rect, image: Size): Rect | null {
  const width = clamp(Math.round(rect.width), 1, image.width);
  const height = clamp(Math.round(rect.height), 1, image.height);
  if (width === image.width && height === image.height) return null;
  return {
    x: clamp(Math.round(rect.x), 0, image.width - width),
    y: clamp(Math.round(rect.y), 0, image.height - height),
    width,
    height,
  };
}

/** Tamaño de la foto recortada y girada. */
export function outputSize(image: Size, { crop, rotation }: { crop: Rect | null; rotation: number }): Size {
  return rotatedSize(crop ?? image, rotation);
}

/** El mayor marco con esa proporción, centrado lo más cerca posible del actual. */
export function fitRatio(current: Rect, ratio: number, bounds: Size): Rect {
  const width = Math.min(bounds.width, bounds.height * ratio);
  const height = width / ratio;
  return {
    x: clamp(current.x + current.width / 2 - width / 2, 0, bounds.width - width),
    y: clamp(current.y + current.height / 2 - height / 2, 0, bounds.height - height),
    width,
    height,
  };
}

export function moveRect(rect: Rect, dx: number, dy: number, bounds: Size): Rect {
  return {
    ...rect,
    x: clamp(rect.x + dx, 0, bounds.width - rect.width),
    y: clamp(rect.y + dy, 0, bounds.height - rect.height),
  };
}

/** Arrastra una esquina dejando fija la opuesta. */
export function resizeRect(
  rect: Rect,
  corner: Corner,
  dx: number,
  dy: number,
  bounds: Size,
  ratio: number | null,
): Rect {
  const west = corner.includes('w');
  const north = corner.includes('n');
  const anchorX = west ? rect.x + rect.width : rect.x;
  const anchorY = north ? rect.y + rect.height : rect.y;
  // Espacio disponible desde la esquina fija hacia la arrastrada.
  const maxWidth = west ? anchorX : bounds.width - anchorX;
  const maxHeight = north ? anchorY : bounds.height - anchorY;

  let width = rect.width + (west ? -dx : dx);
  let height = rect.height + (north ? -dy : dy);
  if (ratio === null) {
    width = clamp(width, Math.min(MIN_SIDE, maxWidth), maxWidth);
    height = clamp(height, Math.min(MIN_SIDE, maxHeight), maxHeight);
  } else {
    const max = Math.min(maxWidth, maxHeight * ratio);
    width = clamp(Math.max(width, height * ratio), Math.min(MIN_SIDE * Math.max(1, ratio), max), max);
    height = width / ratio;
  }
  return { x: west ? anchorX - width : anchorX, y: north ? anchorY - height : anchorY, width, height };
}
