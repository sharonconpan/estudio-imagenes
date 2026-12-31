import { describe, expect, it } from 'vitest';
import { fitScale, previewSide, stepScale } from './zoom';

const big = { width: 4000, height: 3000 };

describe('zoom', () => {
  it('ajusta al lado más restrictivo', () => expect(fitScale(big, { width: 1000, height: 600 })).toBe(0.2));
  it('ajustar no amplía imágenes pequeñas', () =>
    expect(fitScale({ width: 100, height: 50 }, { width: 1000, height: 600 })).toBe(1));
  it('acerca y aleja en pasos reversibles', () => expect(stepScale(stepScale(1, 1, 0.2), -1, 0.2)).toBeCloseTo(1));
  it('respeta los límites', () => {
    expect(stepScale(8, 1, 0.2)).toBe(8);
    expect(stepScale(0.1, -1, 0.2)).toBe(0.1);
    expect(stepScale(0.05, -1, 0.05)).toBe(0.05);
  });
  it('dibuja a mayor resolución solo al ampliar', () => {
    expect(previewSide(big, 0.2)).toBe(1600);
    expect(previewSide(big, 1)).toBe(4000);
    expect(previewSide(big, 3)).toBe(4000);
  });
});
