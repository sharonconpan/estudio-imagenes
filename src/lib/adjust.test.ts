import { describe, expect, it } from 'vitest';
import { applyAdjustments, NEUTRAL } from './adjust';

const run = (changes: Partial<typeof NEUTRAL>) => {
  const px = new Uint8ClampedArray([100, 120, 140, 255]);
  applyAdjustments(px, { ...NEUTRAL, ...changes });
  return Array.from(px);
};

describe('applyAdjustments', () => {
  it('no cambia nada en neutro', () => expect(run({})).toEqual([100, 120, 140, 255]));
  it('la exposición +100 duplica la luz', () => expect(run({ exposure: 100 })).toEqual([200, 240, 255, 255]));
  it('la temperatura cálida sube rojo y baja azul', () => expect(run({ temperature: 50 })).toEqual([120, 120, 120, 255]));
  it('saturación -100 deja gris', () => {
    const [r, g, b] = run({ saturation: -100 });
    expect(r).toBe(g);
    expect(g).toBe(b);
  });
});
