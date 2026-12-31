import { RefObject } from 'react';

interface Props {
  image: ImageBitmap | null;
  loading: boolean;
  canvas: RefObject<HTMLCanvasElement | null>;
}

export default function Viewer({ image, loading, canvas }: Props) {
  return (
    <main>
      {image ? <canvas ref={canvas} /> : <p>{loading ? 'Cargando…' : 'Abre una carpeta para empezar.'}</p>}
    </main>
  );
}
