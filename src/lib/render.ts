import { Adjustments, applyAdjustments } from './adjust';

/** Dibuja la imagen girada y ajustada. maxSide limita el tamaño de la vista previa. */
export function render(
  canvas: HTMLCanvasElement,
  image: ImageBitmap,
  adjustments: Adjustments,
  rotation: number,
  maxSide = Infinity,
): void {
  const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
  const w = Math.max(1, Math.round(image.width * scale));
  const h = Math.max(1, Math.round(image.height * scale));
  const sideways = rotation % 180 !== 0;
  canvas.width = sideways ? h : w;
  canvas.height = sideways ? w : h;

  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.fillStyle = '#fff'; // JPG no admite transparencia
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((rotation * Math.PI) / 180);
  ctx.drawImage(image, -w / 2, -h / 2, w, h);

  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  applyAdjustments(pixels.data, adjustments);
  ctx.putImageData(pixels, 0, 0);
}
