import { ReactNode } from 'react';
import { Adjustments } from '../lib/adjust';
import { useLookBase } from '../hooks/useLookBase';
import { Edit, EditChange, flip, rotate } from '../lib/edit';
import { FILTERS } from '../lib/filters';
import { activePreset, presetChange, PRESETS } from '../lib/presets';
import { FlipHorizontalIcon, FlipVerticalIcon, RotateLeftIcon, RotateRightIcon } from './icons';
import LookButton from './LookButton';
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
  image: ImageBitmap | null;
  edit: Edit;
  disabled: boolean;
  onChange: (change: EditChange, group?: string) => void;
  onGestureEnd: () => void;
  /** Paneles adicionales, encima de Preajustes. */
  header?: ReactNode;
  /** Paneles adicionales, debajo de Transformar. */
  children?: ReactNode;
}

export default function EditPanels({ image, edit, disabled, onChange, onGestureEnd, header, children }: Props) {
  // Sin foto cargada no se marca ninguno.
  const active = disabled ? undefined : activePreset(edit);
  const base = useLookBase(image, edit);
  return (
    <aside aria-label="Ajustes">
      {header}
      <Panel title="Preajustes">
        <div className="button-row">
          {PRESETS.map((preset) => (
            <LookButton
              key={preset.name}
              name={preset.name}
              base={base}
              preview={{ ...edit, ...presetChange(preset) }}
              active={preset === active}
              disabled={disabled}
              onClick={() => onChange(presetChange(preset))}
            />
          ))}
        </div>
      </Panel>
      <Panel title="Filtros">
        <div className="button-row">
          {[{ id: null, name: 'Ninguno' }, ...FILTERS].map(({ id, name }) => (
            <LookButton
              key={name}
              name={name}
              base={base}
              preview={{ ...edit, filter: id, intensity: 100 }}
              active={!disabled && edit.filter === id}
              disabled={disabled}
              // Un filtro nuevo empieza a plena intensidad; repetir el activo la conserva.
              onClick={() => edit.filter !== id && onChange({ filter: id, intensity: 100 })}
            />
          ))}
        </div>
        <div className="filter-sliders">
          <Slider
            label="Intensidad"
            min={0}
            reset={100}
            value={edit.intensity}
            disabled={disabled || !edit.filter}
            onChange={(intensity) => onChange({ intensity }, 'intensity')}
            onGestureEnd={onGestureEnd}
          />
          <Slider
            label="Viñeta"
            min={0}
            value={edit.vignette}
            disabled={disabled}
            onChange={(vignette) => onChange({ vignette }, 'vignette')}
            onGestureEnd={onGestureEnd}
          />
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
          <button disabled={disabled} onClick={() => onChange((e) => flip(e, 'horizontal'))} aria-label="Voltear horizontal" title="Voltear horizontal">
            <FlipHorizontalIcon /> Horizontal
          </button>
          <button disabled={disabled} onClick={() => onChange((e) => flip(e, 'vertical'))} aria-label="Voltear vertical" title="Voltear vertical">
            <FlipVerticalIcon /> Vertical
          </button>
        </div>
      </Panel>
      {children}
    </aside>
  );
}
