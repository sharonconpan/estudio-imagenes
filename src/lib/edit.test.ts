import { describe, expect, it } from 'vitest';
import { applyLook, Edit, flip, INITIAL, pickLook, rotate } from './edit';

describe('rotate', () => {
  it('gira a la derecha', () => expect(rotate(INITIAL, 90).rotation).toBe(90));
  it('gira a la izquierda sin valores negativos', () => expect(rotate(INITIAL, -90).rotation).toBe(270));
  it('completa la vuelta', () => expect(rotate({ ...INITIAL, rotation: 270 }, 90).rotation).toBe(0));
});

describe('pickLook', () => {
  it('copia los colores, sin recorte ni giro', () => {
    const edit = { ...INITIAL, exposure: 5, temperature: -3, rotation: 90, crop: { x: 0, y: 0, width: 9, height: 9 } };
    expect(pickLook(edit)).toEqual({
      exposure: 5,
      contrast: 0,
      saturation: 0,
      temperature: -3,
      filter: null,
      intensity: 100,
      vignette: 0,
    });
  });
  it('incluye el filtro, su intensidad y la viñeta', () => {
    const edit: Edit = { ...INITIAL, filter: 'sepia', intensity: 40, vignette: 25 };
    expect(applyLook(pickLook(edit))(INITIAL)).toMatchObject({ filter: 'sepia', intensity: 40, vignette: 25 });
  });
});

describe('flip', () => {
  it('voltea lo que se ve, también con la foto girada', () => {
    expect(flip(INITIAL, 'horizontal')).toEqual({ flipX: true });
    expect(flip({ ...INITIAL, rotation: 90 }, 'horizontal')).toEqual({ flipY: true });
    expect(flip({ ...INITIAL, rotation: 180 }, 'vertical')).toEqual({ flipY: true });
    expect(flip({ ...INITIAL, rotation: 270 }, 'vertical')).toEqual({ flipX: true });
  });
  it('dos veces lo deja igual', () => {
    const once: Edit = { ...INITIAL, ...flip(INITIAL, 'horizontal') };
    expect({ ...once, ...flip(once, 'horizontal') }).toEqual(INITIAL);
  });
});

describe('espejo al copiar', () => {
  const source = { ...INITIAL, rotation: 90, flipY: true }; // se ve volteada en horizontal

  it('solo se copia si se pide', () => {
    expect(pickLook(source)).not.toHaveProperty('mirror');
    expect(applyLook(pickLook(source))({ ...INITIAL, flipX: true })).not.toHaveProperty('flipX');
  });
  it('conserva la dirección que se ve, sea cual sea el giro del destino', () => {
    const paste = applyLook(pickLook(source, true));
    expect(paste(INITIAL)).toMatchObject({ flipX: true, flipY: false });
    expect(paste({ ...INITIAL, rotation: 270 })).toMatchObject({ flipX: false, flipY: true });
  });
});
