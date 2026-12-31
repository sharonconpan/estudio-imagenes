import { describe, expect, it } from 'vitest';
import { fitRatio, fromView, fullRect, moveRect, outputSize, resizeRect, toCrop, toView } from './crop';

const image = { width: 400, height: 300 };
const rect = { x: 10, y: 20, width: 100, height: 50 };

const at = (rotation: number, flipX = false, flipY = false) => ({ rotation, flipX, flipY });

describe('giro y espejo del recorte', () => {
  it('coloca el marco sobre el mismo contenido al girar', () => {
    expect(toView(rect, image, at(90))).toEqual({ x: 230, y: 10, width: 50, height: 100 });
    expect(toView(rect, image, at(180))).toEqual({ x: 290, y: 230, width: 100, height: 50 });
    expect(toView(rect, image, at(270))).toEqual({ x: 20, y: 290, width: 50, height: 100 });
  });
  it('voltea antes de girar', () => {
    expect(toView(rect, image, at(0, true))).toEqual({ x: 290, y: 20, width: 100, height: 50 });
    expect(toView(rect, image, at(90, true))).toEqual({ x: 230, y: 290, width: 50, height: 100 });
  });
  it('se puede invertir con cualquier giro y espejo', () => {
    for (const rotation of [0, 90, 180, 270])
      for (const flipX of [false, true])
        for (const flipY of [false, true]) {
          const orientation = at(rotation, flipX, flipY);
          expect(fromView(toView(rect, image, orientation), image, orientation)).toEqual(rect);
        }
  });
  it('da el tamaño de salida recortado y girado', () => {
    expect(outputSize(image, { crop: null, rotation: 90 })).toEqual({ width: 300, height: 400 });
    expect(outputSize(image, { crop: rect, rotation: 90 })).toEqual({ width: 50, height: 100 });
  });
});

describe('toCrop', () => {
  it('redondea a píxeles enteros sin salirse de la foto', () =>
    expect(toCrop({ x: 299.6, y: -0.2, width: 100.5, height: 50.4 }, image)).toEqual({
      x: 299,
      y: 0,
      width: 101,
      height: 50,
    }));
  it('la foto entera no es un recorte', () => expect(toCrop(fullRect(image), image)).toBeNull());
});

describe('fitRatio', () => {
  it('usa todo lo que cabe de cada proporción', () => {
    expect(fitRatio(fullRect(image), 1, image)).toEqual({ x: 50, y: 0, width: 300, height: 300 });
    expect(fitRatio(fullRect(image), 4 / 5, image)).toEqual({ x: 80, y: 0, width: 240, height: 300 });
    expect(fitRatio(fullRect(image), 16 / 9, image)).toEqual({ x: 0, y: 37.5, width: 400, height: 225 });
  });
  it('sigue al marco actual sin salirse', () => expect(fitRatio(rect, 1, image).x).toBe(0));
});

describe('arrastre', () => {
  it('mueve sin salirse', () => {
    expect(moveRect(rect, 1000, -1000, image)).toEqual({ ...rect, x: 300, y: 0 });
  });
  it('redimensiona libre desde cada esquina, con la opuesta fija', () => {
    expect(resizeRect(rect, 'se', 20, 10, image, null)).toEqual({ x: 10, y: 20, width: 120, height: 60 });
    expect(resizeRect(rect, 'nw', 20, 10, image, null)).toEqual({ x: 30, y: 30, width: 80, height: 40 });
  });
  it('no baja del mínimo ni se invierte', () =>
    expect(resizeRect(rect, 'se', -500, -500, image, null)).toEqual({ x: 10, y: 20, width: 16, height: 16 }));
  it('mantiene la proporción y se detiene en el borde', () => {
    const square = resizeRect({ x: 0, y: 0, width: 100, height: 100 }, 'se', 1000, 0, image, 1);
    expect(square).toEqual({ x: 0, y: 0, width: 300, height: 300 });
  });
});
