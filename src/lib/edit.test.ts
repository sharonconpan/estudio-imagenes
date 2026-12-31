import { describe, expect, it } from 'vitest';
import { INITIAL, pickLook, rotate } from './edit';

describe('rotate', () => {
  it('gira a la derecha', () => expect(rotate(INITIAL, 90).rotation).toBe(90));
  it('gira a la izquierda sin valores negativos', () => expect(rotate(INITIAL, -90).rotation).toBe(270));
  it('completa la vuelta', () => expect(rotate({ ...INITIAL, rotation: 270 }, 90).rotation).toBe(0));
});

describe('pickLook', () => {
  it('copia los colores, sin recorte ni giro', () => {
    const edit = { ...INITIAL, exposure: 5, temperature: -3, rotation: 90, crop: { x: 0, y: 0, width: 9, height: 9 } };
    expect(pickLook(edit)).toEqual({ exposure: 5, contrast: 0, saturation: 0, temperature: -3 });
  });
});
