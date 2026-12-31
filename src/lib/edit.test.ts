import { describe, expect, it } from 'vitest';
import { INITIAL, rotate } from './edit';

describe('rotate', () => {
  it('gira a la derecha', () => expect(rotate(INITIAL, 90).rotation).toBe(90));
  it('gira a la izquierda sin valores negativos', () => expect(rotate(INITIAL, -90).rotation).toBe(270));
  it('completa la vuelta', () => expect(rotate({ ...INITIAL, rotation: 270 }, 90).rotation).toBe(0));
});
