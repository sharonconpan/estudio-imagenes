interface Props {
  label: string;
  value: number;
  disabled: boolean;
  onChange: (value: number) => void;
  /** Se llama al soltar el ratón o la tecla, y al perder el foco. */
  onGestureEnd: () => void;
  /** Clase extra para el riel, por ejemplo un degradado. */
  track?: string;
}

/** Control de -100 a 100. Doble clic lo devuelve a cero. */
export default function Slider({ label, value, disabled, onChange, onGestureEnd, track }: Props) {
  return (
    <label className="slider">
      <span>
        {label} <output>{value > 0 ? `+${value}` : value}</output>
      </span>
      <input
        type="range"
        className={track}
        aria-label={label}
        title="Doble clic para volver a cero"
        min={-100}
        max={100}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        onDoubleClick={() => {
          onChange(0);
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
