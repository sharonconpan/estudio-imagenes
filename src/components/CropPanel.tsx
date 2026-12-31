import { Crop } from '../hooks/useCrop';
import { RATIOS } from '../lib/crop';
import Panel from './Panel';

interface Props {
  crop: Crop;
  disabled: boolean;
  onStart: () => void;
}

export default function CropPanel({ crop, disabled, onStart }: Props) {
  return (
    <Panel title="Recorte">
      {crop.active ? (
        <>
          <div className="button-row">
            {RATIOS.map(({ label, value }) => (
              <button key={label} className="preset" aria-pressed={crop.ratio === value} onClick={() => crop.setRatio(value)}>
                {label}
              </button>
            ))}
          </div>
          <button className="wide" onClick={crop.selectAll}>
            Toda la foto
          </button>
          <div className="button-row crop-actions">
            <button onClick={crop.cancel} title="Cancelar (Esc)">
              Cancelar
            </button>
            <button className="primary" onClick={crop.apply}>
              Aplicar
            </button>
          </div>
        </>
      ) : (
        <button className="wide first" disabled={disabled} onClick={onStart}>
          Recortar
        </button>
      )}
    </Panel>
  );
}
