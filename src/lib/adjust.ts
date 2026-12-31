export interface Adjustments {
  exposure: number;
  contrast: number;
  saturation: number;
  temperature: number;
}

export const NEUTRAL: Adjustments = { exposure: 0, contrast: 0, saturation: 0, temperature: 0 };

/** Ajusta píxeles RGBA en el mismo arreglo. Cada valor va de -100 a 100. */
export function applyAdjustments(data: Uint8ClampedArray, a: Adjustments): void {
  const gain = 2 ** (a.exposure / 100);
  const contrast = 1 + a.contrast / 100;
  const saturation = 1 + a.saturation / 100;
  const warmth = a.temperature * 0.4;

  for (let i = 0; i < data.length; i += 4) {
    let r = (data[i] * gain - 128) * contrast + 128 + warmth;
    let g = (data[i + 1] * gain - 128) * contrast + 128;
    let b = (data[i + 2] * gain - 128) * contrast + 128 - warmth;
    const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    r = luma + (r - luma) * saturation;
    g = luma + (g - luma) * saturation;
    b = luma + (b - luma) * saturation;
    data[i] = r;
    data[i + 1] = g;
    data[i + 2] = b;
  }
}
