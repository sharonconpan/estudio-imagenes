interface Props {
  label: string;
  value: number;
  disabled: boolean;
  onChange: (value: number) => void;
  /** Se llama al soltar el ratón o la tecla, y al perder el foco. */
  onGestureEnd: () => void;
  /** Clase extra para el riel, por ejemplo un degradado. */
  track?: string;
  min?: number;
  /** Valor al que vuelve con doble clic. */
  reset?: number;
}

/** Control hasta 100, desde -100 si no se indica otro mínimo. Doble clic lo restablece. */
export default function Slider({ label, value, disabled, onChange, onGestureEnd, track, min = -100, reset = 0 }: Props) {
  return (
    <label className="slider">
      <span>
        {label} <output>{min < 0 && value > 0 ? `+${value}` : value}</output>
      </span>
      <input
        type="range"
        className={track}
        aria-label={label}
        title={`Doble clic para volver a ${reset}`}
        min={min}
        max={100}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        onDoubleClick={() => {
          onChange(reset);
          onGestureEnd();
        }}
        onPointerDown={onGestureEnd}
        onPointerUp={onGestureEnd}
        onPointerCancel={onGestureEnd}
        onKeyUp={onGestureEnd}
        onBlur={onGestureEnd}
      />
    </label>
  );
}
