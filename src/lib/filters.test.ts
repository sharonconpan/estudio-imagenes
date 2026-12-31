import { describe, expect, it } from 'vitest';
import { INITIAL } from './edit';
import { applyColors, applyFilter, applyVignette, FILTERS } from './filters';

const pixel = (r: number, g: number, b: number) => new Uint8ClampedArray([r, g, b, 255]);

describe('applyFilter', () => {
  it('con intensidad 0 no cambia nada', () => {
    for (const { id } of FILTERS) {
      const data = pixel(200, 100, 50);
      applyFilter(data, id, 0);
      expect([...data]).toEqual([200, 100, 50, 255]);
    }
  });
  it('invierte los colores sin tocar la transparencia', () => {
    const data = pixel(200, 100, 0);
    applyFilter(data, 'invert', 100);
    expect([...data]).toEqual([55, 155, 255, 255]);
  });
  it('a media intensidad queda a medio camino', () => {
    const data = pixel(200, 100, 0);
    applyFilter(data, 'invert', 50);
    expect([...data]).toEqual([128, 128, 128, 255]);
  });
  it('los de blanco y negro dejan gris y el intenso contrasta más', () => {
    const soft = pixel(220, 200, 210);
    const strong = pixel(220, 200, 210);
    applyFilter(soft, 'monoSoft', 100);
    applyFilter(strong, 'monoStrong', 100);
    for (const data of [soft, strong]) expect(new Set(data.slice(0, 3)).size).toBe(1);
    expect(strong[0]).toBeGreaterThan(soft[0]);
  });
  it('sepia da un tono cálido y desvanecido levanta el negro', () => {
    const sepia = pixel(100, 100, 100);
    applyFilter(sepia, 'sepia', 100);
    expect(sepia[0]).toBeGreaterThan(sepia[1]);
    expect(sepia[1]).toBeGreaterThan(sepia[2]);
    const fade = pixel(0, 0, 0);
    applyFilter(fade, 'fade', 100);
    expect(fade[0]).toBe(45);
  });
  it('cine enfría las sombras y calienta las luces', () => {
    const dark = pixel(50, 50, 50);
    const light = pixel(200, 200, 200);
    applyFilter(dark, 'cinema', 100);
    applyFilter(light, 'cinema', 100);
    expect(dark[2]).toBeGreaterThan(dark[0]);
    expect(light[0]).toBeGreaterThan(light[2]);
  });
});

describe('applyVignette', () => {
  const flat = (side: number) => new Uint8ClampedArray(side * side * 4).fill(200);
  const at = (data: Uint8ClampedArray, side: number, x: number, y: number) => data[(y * side + x) * 4];

  it('oscurece las esquinas por igual y respeta el centro', () => {
    const data = flat(9);
    applyVignette(data, 9, 9, 100);
    expect(at(data, 9, 4, 4)).toBe(200);
    expect(at(data, 9, 0, 0)).toBeLessThan(80);
    expect(at(data, 9, 8, 8)).toBe(at(data, 9, 0, 0));
  });
  it('se aplica después del filtro', () => {
    const data = flat(9);
    applyColors(data, 9, 9, { ...INITIAL, filter: 'invert', vignette: 100 });
    expect(at(data, 9, 4, 4)).toBe(55);
    expect(at(data, 9, 0, 0)).toBeLessThan(25);
  });
});
