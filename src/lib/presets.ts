import { Adjustments, NEUTRAL } from './adjust';

export interface Preset {
  name: string;
  values: Adjustments;
}

/** Cada preajuste fija los cuatro ajustes; el giro no se toca. */
export const PRESETS: Preset[] = [
  { name: 'Original', values: NEUTRAL },
  { name: 'Vívido', values: { exposure: 5, contrast: 15, saturation: 35, temperature: 0 } },
  { name: 'Suave', values: { exposure: 10, contrast: -20, saturation: -10, temperature: 5 } },
  { name: 'Cálido', values: { exposure: 5, contrast: 5, saturation: 10, temperature: 35 } },
  { name: 'Frío', values: { exposure: 0, contrast: 5, saturation: 0, temperature: -35 } },
  { name: 'Dramático', values: { exposure: -10, contrast: 40, saturation: -15, temperature: 0 } },
  { name: 'Blanco y negro', values: { exposure: 0, contrast: 15, saturation: -100, temperature: 0 } },
  { name: 'Vintage', values: { exposure: 5, contrast: -10, saturation: -35, temperature: 25 } },
];

const KEYS = Object.keys(NEUTRAL) as (keyof Adjustments)[];

/** El preajuste que coincide exactamente con los ajustes actuales, si lo hay. */
export function activePreset(current: Adjustments): Preset | undefined {
  return PRESETS.find((p) => KEYS.every((key) => p.values[key] === current[key]));
}
