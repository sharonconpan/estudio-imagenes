import { describe, expect, it } from 'vitest';
import { histogram, peak } from './histogram';

const pixels = (...colors: number[][]) => new Uint8ClampedArray(colors.flatMap(([r, g, b]) => [r, g, b, 255]));

describe('histogram', () => {
  it('cuenta cada canal por separado', () => {
    const h = histogram(pixels([0, 10, 255], [0, 20, 255]));
    expect([h.r[0], h.g[10], h.g[20], h.b[255]]).toEqual([2, 1, 1, 2]);
    expect(h.r).toHaveLength(256);
  });
  it('escala sin contar los extremos recortados', () =>
    expect(peak(histogram(pixels([0, 0, 0], [0, 0, 0], [100, 100, 100])))).toBe(1));
  it('usa los extremos si no hay nada más', () =>
    expect(peak(histogram(pixels([0, 0, 0], [255, 255, 255], [255, 255, 255])))).toBe(2));
});
