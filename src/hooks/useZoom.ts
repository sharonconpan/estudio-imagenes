import { useEffect, useState } from 'react';
import { fitScale, previewSide, Size, stepScale } from '../lib/zoom';

/** Zoom de la vista previa. Cada foto empieza ajustada a la ventana. */
export function useZoom(image: ImageBitmap | null, rotation: number) {
  const [viewport, setViewport] = useState<HTMLDivElement | null>(null);
  const [view, setView] = useState<Size>({ width: 0, height: 0 });
  const [zoom, setZoom] = useState<{ image: ImageBitmap | null; scale: number | null }>({ image: null, scale: null });

  useEffect(() => {
    if (!viewport) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setView({ width, height });
    });
    observer.observe(viewport);
    return () => observer.disconnect();
  }, [viewport]);

  const sideways = rotation % 180 !== 0;
  const natural = image
    ? { width: sideways ? image.height : image.width, height: sideways ? image.width : image.height }
    : { width: 1, height: 1 };
  const fit = fitScale(natural, view);
  // null significa "ajustar".
  const chosen = zoom.image === image ? zoom.scale : null;
  const scale = chosen ?? fit;
  const set = (next: number | null) => setZoom({ image, scale: next });

  return {
    viewport,
    setViewport,
    scale,
    isFit: chosen === null,
    width: Math.floor(natural.width * scale),
    height: Math.floor(natural.height * scale),
    maxSide: image ? previewSide(natural, scale) : 1600,
    fit: () => set(null),
    actual: () => set(1),
    zoomIn: () => set(stepScale(scale, 1, fit)),
    zoomOut: () => set(stepScale(scale, -1, fit)),
  };
}

export type Zoom = ReturnType<typeof useZoom>;
