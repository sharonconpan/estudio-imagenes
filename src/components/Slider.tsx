interface Props {
  label: string;
  value: number;
  disabled: boolean;
  onChange: (value: number) => void;
}

/** Control de -100 a 100. Doble clic lo devuelve a cero. */
export default function Slider({ label, value, disabled, onChange }: Props) {
  return (
    <label>
      <span>{label} <b>{value}</b></span>
      <input
        type="range"
        min={-100}
        max={100}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(Number(e.target.value))}
        onDoubleClick={() => onChange(0)}
      />
    </label>
  );
}
