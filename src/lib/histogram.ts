export interface Histogram {
  r: number[];
  g: number[];
  b: number[];
}

/** Cuenta los niveles de cada canal en píxeles RGBA. */
export function histogram(data: Uint8ClampedArray): Histogram {
  const bins = () => new Array<number>(256).fill(0);
  const h = { r: bins(), g: bins(), b: bins() };
  for (let i = 0; i < data.length; i += 4) {
    h.r[data[i]]++;
    h.g[data[i + 1]]++;
    h.b[data[i + 2]]++;
  }
  return h;
}

/** Altura de referencia. Ignora los extremos para que el recorte no aplaste el resto. */
export function peak({ r, g, b }: Histogram): number {
  const inner = Math.max(...[r, g, b].map((c) => Math.max(...c.slice(1, 255))));
  return inner || Math.max(1, r[0], r[255], g[0], g[255], b[0], b[255]);
}

const SAMPLE = 256;

/** Histograma de un lienzo, muestreado para que no frene la vista previa. */
export function canvasHistogram(source: HTMLCanvasElement): Histogram {
  const scale = Math.min(1, SAMPLE / Math.max(source.width, source.height));
  const small = document.createElement('canvas');
  small.width = Math.max(1, Math.round(source.width * scale));
  small.height = Math.max(1, Math.round(source.height * scale));
  const ctx = small.getContext('2d', { willReadFrequently: true })!;
  ctx.imageSmoothingEnabled = false; // toma píxeles reales, sin promediarlos
  ctx.drawImage(source, 0, 0, small.width, small.height);
  return histogram(ctx.getImageData(0, 0, small.width, small.height).data);
}
