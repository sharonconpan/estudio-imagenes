import { useEffect, useRef } from 'react';
import { Edit } from '../lib/edit';
import { applyColors } from '../lib/filters';

interface Props {
  name: string;
  /** Foto actual en pequeño, con su encuadre y sin cambios de color. */
  base: ImageData | null;
  /** Edición que tendría la foto al pulsar. */
  preview: Edit;
  active: boolean;
  disabled: boolean;
  onClick: () => void;
}

/** Botón de preajuste o filtro con una miniatura de cómo quedaría la foto. */
export default function LookButton({ name, base, preview, active, disabled, onClick }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const target = canvas.current;
    if (!target || !base) return;
    target.width = base.width;
    target.height = base.height;
    const pixels = new ImageData(base.data.slice(), base.width, base.height);
    applyColors(pixels.data, base.width, base.height, preview);
    target.getContext('2d')!.putImageData(pixels, 0, 0);
  }, [base, preview]);

  return (
    <button className="preset look" disabled={disabled} aria-pressed={active} onClick={onClick}>
      {base && <canvas ref={canvas} aria-hidden="true" />}
      {name}
    </button>
  );
}
