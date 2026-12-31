import { Adjustments } from './adjust';
import type { Rect } from './crop';
import { INITIAL } from './edit';
import { render } from './render';

const CLIP = 0.005; // fracción de píxeles que se ignora en cada extremo
const MAX_CONTRAST = 60;

type Levels = Pick<Adjustments, 'exposure' | 'contrast'>;

/** Exposición y contraste que centran y extienden los tonos de unos píxeles RGBA. */
export function autoLevels(data: Uint8ClampedArray): Levels {
  const bins = new Array<number>(256).fill(0);
  for (let i = 0; i < data.length; i += 4)
    bins[Math.round(0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2])]++;

  // Primer nivel, recorriendo desde un extremo, que supera la fracción ignorada.
  const limit = (data.length / 4) * CLIP;
  const edge = (from: number, step: 1 | -1) => {
    let level = from;
    for (let seen = bins[level]; seen <= limit && bins[level + step] !== undefined; seen += bins[level]) level += step;
    return level;
  };
  const low = edge(0, 1);
  const high = edge(255, -1);
  // Una imagen casi plana no tiene tonos que extender.
  if (high - low < 10) return { exposure: 0, contrast: 0 };

  // La exposición lleva el tono central al gris medio; el contraste separa los extremos.
  const gain = 127.5 / ((low + high) / 2);
  const contrast = (high + low) / (high - low);
  return {
    exposure: Math.max(-100, Math.min(100, Math.round(100 * Math.log2(gain)))),
    contrast: Math.min(MAX_CONTRAST, Math.round((contrast - 1) * 100)),
  };
}

/** Niveles automáticos calculados sobre los colores originales de la zona recortada. */
export function autoAdjust(image: ImageBitmap, crop: Rect | null): Levels {
  const canvas = document.createElement('canvas');
  render(canvas, image, { ...INITIAL, crop }, 512);
  return autoLevels(canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height).data);
}
