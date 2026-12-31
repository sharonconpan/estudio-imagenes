import { PointerEvent, useRef } from 'react';
import { Corner, moveRect, Rect, resizeRect } from '../lib/crop';
import { Crop } from '../hooks/useCrop';

const CORNERS: Corner[] = ['nw', 'ne', 'sw', 'se'];

/** Marco de recorte sobre la imagen: se arrastra entero o por las esquinas. */
export default function CropOverlay({ crop }: { crop: Crop }) {
  const { rect, bounds, ratio } = crop;
  const area = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; rect: Rect; corner?: Corner } | null>(null);

  const start = (e: PointerEvent, corner?: Corner) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, rect, corner };
  };

  const move = (e: PointerEvent) => {
    const from = drag.current;
    if (!from) return;
    // De píxeles de pantalla a píxeles de la foto, según el zoom.
    const box = area.current!.getBoundingClientRect();
    const dx = ((e.clientX - from.x) * bounds.width) / box.width;
    const dy = ((e.clientY - from.y) * bounds.height) / box.height;
    crop.setRect(
      from.corner ? resizeRect(from.rect, from.corner, dx, dy, bounds, ratio) : moveRect(from.rect, dx, dy, bounds),
    );
  };

  const end = () => {
    drag.current = null;
  };

  const percent = (value: number, total: number) => `${(value / total) * 100}%`;

  return (
    <div className="crop" ref={area}>
      <div
        className="crop-frame"
        role="group"
        aria-label="Marco de recorte"
        style={{
          left: percent(rect.x, bounds.width),
          top: percent(rect.y, bounds.height),
          width: percent(rect.width, bounds.width),
          height: percent(rect.height, bounds.height),
        }}
        onPointerDown={(e) => start(e)}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        onLostPointerCapture={end}
      >
        {CORNERS.map((corner) => (
          // Los movimientos de la esquina suben hasta el marco, que los procesa.
          <span key={corner} className={`crop-handle ${corner}`} onPointerDown={(e) => start(e, corner)} />
        ))}
      </div>
    </div>
  );
}
