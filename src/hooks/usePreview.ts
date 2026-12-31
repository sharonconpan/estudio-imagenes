import { useEffect, useRef } from 'react';
import { Edit } from '../lib/edit';
import { render } from '../lib/render';

/** Redibuja la vista previa, como máximo una vez por fotograma. */
export function usePreview(
  image: ImageBitmap | null,
  edit: Edit,
  maxSide: number,
  onRender?: (canvas: HTMLCanvasElement) => void,
) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      if (!image || !canvas.current) return;
      render(canvas.current, image, edit, maxSide);
      onRender?.(canvas.current);
    });
    return () => cancelAnimationFrame(frame);
  }, [image, edit, maxSide, onRender]);

  return canvas;
}
