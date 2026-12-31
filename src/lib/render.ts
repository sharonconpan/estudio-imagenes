import { fullRect } from './crop';
import { Edit } from './edit';
import { applyColors } from './filters';

/** Dibuja la imagen recortada, volteada, girada y ajustada. maxSide limita el tamaño de la vista previa. */
export function render(
  canvas: HTMLCanvasElement,
  image: ImageBitmap,
  edit: Edit,
  maxSide = Infinity,
): void {
  const source = edit.crop ?? fullRect(image);
  const scale = Math.min(1, maxSide / Math.max(source.width, source.height));
  const w = Math.max(1, Math.round(source.width * scale));
  const h = Math.max(1, Math.round(source.height * scale));
  const sideways = edit.rotation % 180 !== 0;
  canvas.width = sideways ? h : w;
  canvas.height = sideways ? w : h;

  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.fillStyle = '#fff'; // JPG no admite transparencia
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate((edit.rotation * Math.PI) / 180);
  ctx.scale(edit.flipX ? -1 : 1, edit.flipY ? -1 : 1);
  ctx.drawImage(image, source.x, source.y, source.width, source.height, -w / 2, -h / 2, w, h);

  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  applyColors(pixels.data, canvas.width, canvas.height, edit);
  ctx.putImageData(pixels, 0, 0);
}
