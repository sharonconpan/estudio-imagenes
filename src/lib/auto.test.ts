import { describe, expect, it } from 'vitest';
import { applyAdjustments, NEUTRAL } from './adjust';
import { autoLevels } from './auto';

/** Degradado gris de low a high. */
const ramp = (low: number, high: number) =>
  new Uint8ClampedArray(
    Array.from({ length: high - low + 1 }, (_, i) => [low + i, low + i, low + i, 255]).flat(),
  );

const apply = (data: Uint8ClampedArray) => {
  const out = data.slice();
  applyAdjustments(out, { ...NEUTRAL, ...autoLevels(data) });
  return { low: out[0], high: out[out.length - 4] };
};

describe('autoLevels', () => {
  it('no toca una imagen que ya usa todo el rango', () =>
    expect(autoLevels(new Uint8ClampedArray([0, 0, 0, 255, 255, 255, 255, 255]))).toEqual({
      exposure: 0,
      contrast: 0,
    }));
  it('aclara una imagen oscura', () => {
    expect(autoLevels(ramp(10, 90)).exposure).toBeGreaterThan(0);
    expect(apply(ramp(10, 90)).high).toBeGreaterThan(180);
  });
  it('oscurece y contrasta una imagen lavada', () => {
    const levels = autoLevels(ramp(110, 240));
    expect(levels.exposure).toBeLessThan(0);
    expect(levels.contrast).toBeGreaterThan(0);
    expect(apply(ramp(110, 240)).low).toBeLessThan(110);
  });
  it('extiende una imagen de poco contraste', () => {
    const { low, high } = apply(ramp(100, 155));
    expect(high - low).toBeGreaterThan(80);
  });
  it('deja igual una imagen de un solo color', () =>
    expect(autoLevels(ramp(40, 40))).toEqual({ exposure: 0, contrast: 0 }));
  it('respeta los límites de los deslizadores', () => {
    const { exposure, contrast } = autoLevels(ramp(0, 20));
    expect(exposure).toBe(100);
    expect(contrast).toBeGreaterThanOrEqual(0);
    expect(contrast).toBeLessThanOrEqual(100);
  });
  it('ignora unos pocos píxeles sueltos en los extremos', () => {
    const base = Array.from({ length: 20 }, () => Array.from(ramp(60, 120))).flat();
    const noisy = new Uint8ClampedArray([0, 0, 0, 255, ...base, 255, 255, 255, 255]);
    expect(autoLevels(noisy)).toEqual(autoLevels(new Uint8ClampedArray(base)));
  });
});
