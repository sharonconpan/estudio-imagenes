import { Zoom } from '../hooks/useZoom';
import { MinusIcon, PlusIcon } from './icons';

export default function ZoomBar({ zoom }: { zoom: Zoom }) {
  return (
    <div className="zoom-bar" role="group" aria-label="Zoom">
      <button onClick={zoom.zoomOut} aria-label="Alejar" title="Alejar (-)">
        <MinusIcon />
      </button>
      <output>{Math.round(zoom.scale * 100)} %</output>
      <button onClick={zoom.zoomIn} aria-label="Acercar" title="Acercar (+)">
        <PlusIcon />
      </button>
      <button onClick={zoom.fit} aria-pressed={zoom.isFit}>Ajustar</button>
      <button onClick={zoom.actual} aria-pressed={!zoom.isFit && zoom.scale === 1}>100 %</button>
    </div>
  );
}
