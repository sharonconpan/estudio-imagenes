import { ReactNode } from 'react';
import { Adjustments } from '../lib/adjust';
import { Edit, EditChange, rotate } from '../lib/edit';
import { activePreset, PRESETS } from '../lib/presets';
import { RotateLeftIcon, RotateRightIcon } from './icons';
import Panel from './Panel';
import Slider from './Slider';

interface SliderConfig {
  key: keyof Adjustments;
  label: string;
  track?: string;
}

const GROUPS: { title: string; sliders: SliderConfig[] }[] = [
  {
    title: 'Luz',
    sliders: [
      { key: 'exposure', label: 'Exposición' },
      { key: 'contrast', label: 'Contraste' },
    ],
  },
  {
    title: 'Color',
    sliders: [
      { key: 'saturation', label: 'Saturación', track: 'track-saturation' },
      { key: 'temperature', label: 'Temperatura', track: 'track-temperature' },
    ],
  },
];

interface Props {
  edit: Edit;
  disabled: boolean;
  onChange: (change: EditChange, group?: string) => void;
  onGestureEnd: () => void;
  /** Paneles adicionales, encima de Preajustes. */
  header?: ReactNode;
  /** Paneles adicionales, debajo de Transformar. */
  children?: ReactNode;
}

export default function EditPanels({ edit, disabled, onChange, onGestureEnd, header, children }: Props) {
  // Sin foto cargada no se marca ninguno.
  const active = disabled ? undefined : activePreset(edit);
  return (
    <aside aria-label="Ajustes">
      {header}
      <Panel title="Preajustes">
        <div className="button-row">
          {PRESETS.map((preset) => (
            <button
              key={preset.name}
              className="preset"
              disabled={disabled}
              aria-pressed={preset === active}
              onClick={() => onChange(preset.values)}
            >
              {preset.name}
            </button>
          ))}
        </div>
      </Panel>
      {GROUPS.map((group) => (
        <Panel key={group.title} title={group.title}>
          {group.sliders.map(({ key, label, track }) => (
            <Slider
              key={key}
              label={label}
              track={track}
              value={edit[key]}
              disabled={disabled}
              onChange={(value) => onChange({ [key]: value }, key)}
              onGestureEnd={onGestureEnd}
            />
          ))}
        </Panel>
      ))}
      <Panel title="Transformar">
        <div className="button-row">
          <button disabled={disabled} onClick={() => onChange((e) => rotate(e, -90))}>
            <RotateLeftIcon /> Izquierda
          </button>
          <button disabled={disabled} onClick={() => onChange((e) => rotate(e, 90))} title="Girar a la derecha (R)">
            <RotateRightIcon /> Derecha
          </button>
        </div>
      </Panel>
      {children}
    </aside>
  );
}
