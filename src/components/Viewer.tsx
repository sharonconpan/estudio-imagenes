import { ReactNode, RefObject } from 'react';

interface Props {
  image: ImageBitmap | null;
  canvas: RefObject<HTMLCanvasElement | null>;
  /** Contenido cuando no hay imagen que mostrar. */
  placeholder: ReactNode;
}

export default function Viewer({ image, canvas, placeholder }: Props) {
  return <main>{image ? <canvas ref={canvas} aria-label="Vista previa" /> : placeholder}</main>;
}
