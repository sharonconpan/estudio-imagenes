import { ReactNode, RefObject, useLayoutEffect, useRef } from 'react';
import { Zoom } from '../hooks/useZoom';
import ZoomBar from './ZoomBar';

interface Props {
  image: ImageBitmap | null;
  canvas: RefObject<HTMLCanvasElement | null>;
  zoom: Zoom;
  /** Contenido cuando no hay imagen que mostrar. */
  placeholder: ReactNode;
  /** Capa sobre la imagen, con su mismo tamaño en pantalla. */
  overlay?: ReactNode;
}

export default function Viewer({ image, canvas, zoom, placeholder, overlay }: Props) {
  const { viewport, setViewport, width, height } = zoom;
  // Punto de la imagen (de 0 a 1) que está en el centro de la vista.
  const center = useRef({ x: 0.5, y: 0.5 });

  useLayoutEffect(() => {
    center.current = { x: 0.5, y: 0.5 };
  }, [image]);

  useLayoutEffect(() => {
    if (!viewport) return;
    viewport.scrollLeft = center.current.x * viewport.scrollWidth - viewport.clientWidth / 2;
    viewport.scrollTop = center.current.y * viewport.scrollHeight - viewport.clientHeight / 2;
  }, [viewport, width, height]);

  if (!image) return <main>{placeholder}</main>;

  return (
    <main>
      <div
        className="viewport"
        ref={setViewport}
        tabIndex={0}
        aria-label="Área de la imagen"
        data-scrollable
        onScroll={(e) => {
          const el = e.currentTarget;
          center.current = {
            x: (el.scrollLeft + el.clientWidth / 2) / el.scrollWidth,
            y: (el.scrollTop + el.clientHeight / 2) / el.scrollHeight,
          };
        }}
      >
        <div className="stage" style={{ width, height }}>
          <canvas ref={canvas} aria-label="Vista previa" />
          {overlay}
        </div>
      </div>
      <ZoomBar zoom={zoom} />
    </main>
  );
}
