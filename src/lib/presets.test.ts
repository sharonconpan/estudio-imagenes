import { describe, expect, it } from 'vitest';
import { INITIAL } from './edit';
import { activePreset, presetChange, PRESETS } from './presets';

describe('preajustes', () => {
  it('ofrece entre 6 y 8, con "Original" primero', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(6);
    expect(PRESETS.length).toBeLessThanOrEqual(8);
    expect(PRESETS[0].name).toBe('Original');
  });
  it('no repite nombres ni combinaciones', () => {
    expect(new Set(PRESETS.map((p) => p.name)).size).toBe(PRESETS.length);
    expect(new Set(PRESETS.map((p) => JSON.stringify(p.values))).size).toBe(PRESETS.length);
  });
  it('se mantiene dentro del rango de los deslizadores', () => {
    for (const p of PRESETS)
      for (const value of Object.values(p.values)) expect(Math.abs(value)).toBeLessThanOrEqual(100);
  });
  it('no modifica el giro', () => {
    for (const p of PRESETS) expect(p.values).not.toHaveProperty('rotation');
  });
  it('reconoce el activo aunque la foto esté girada', () => {
    const turned = { ...INITIAL, rotation: 90 };
    expect(activePreset(turned)?.name).toBe('Original');
    expect(activePreset({ ...INITIAL, ...PRESETS[2].values })).toBe(PRESETS[2]);
  });
  it('no marca ninguno con ajustes manuales', () =>
    expect(activePreset({ ...INITIAL, exposure: 1 })).toBeUndefined());
  it('"Original" quita filtro y viñeta; los demás los conservan', () => {
    expect(presetChange(PRESETS[0])).toMatchObject({ filter: null, vignette: 0 });
    expect(presetChange(PRESETS[1])).not.toHaveProperty('filter');
    expect(activePreset({ ...INITIAL, filter: 'sepia' })).toBeUndefined();
    expect(activePreset({ ...INITIAL, vignette: 10 })).toBeUndefined();
    expect(activePreset({ ...INITIAL, ...PRESETS[1].values, filter: 'sepia' })).toBe(PRESETS[1]);
  });
});
