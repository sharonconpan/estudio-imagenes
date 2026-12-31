import { Adjustments } from '../lib/adjust';
import { Edit, EditChange } from '../lib/edit';
import Slider from './Slider';

const SLIDERS: [keyof Adjustments, string][] = [
  ['exposure', 'Exposición'],
  ['contrast', 'Contraste'],
  ['saturation', 'Saturación'],
  ['temperature', 'Temperatura'],
];

interface Props {
  edit: Edit;
  disabled: boolean;
  onChange: (change: EditChange) => void;
}

export default function EditPanels({ edit, disabled, onChange }: Props) {
  return (
    <aside>
      {SLIDERS.map(([key, label]) => (
        <Slider key={key} label={label} value={edit[key]} disabled={disabled} onChange={(v) => onChange({ [key]: v })} />
      ))}
    </aside>
  );
}
