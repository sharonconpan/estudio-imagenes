import { describe, expect, it } from 'vitest';
import { INITIAL } from './edit';
import { commit, EMPTY_HISTORY, redo, seal, undo } from './history';

describe('historial', () => {
  const two = commit(commit(EMPTY_HISTORY, { exposure: 10 }), { contrast: 20 });

  it('deshace y rehace paso a paso', () => {
    const back = undo(two);
    expect(back.present).toEqual({ ...INITIAL, exposure: 10 });
    expect(undo(back).present).toEqual(INITIAL);
    expect(redo(back).present).toEqual(two.present);
  });
  it('no hace nada en los extremos', () => {
    expect(undo(EMPTY_HISTORY)).toBe(EMPTY_HISTORY);
    expect(redo(two)).toBe(two);
  });
  it('un cambio nuevo descarta lo que se podía rehacer', () =>
    expect(commit(undo(two), { saturation: 5 }).future).toEqual([]));
  it('un cambio sin efecto no crea paso ni descarta "rehacer"', () => {
    const back = undo(two);
    expect(commit(back, { exposure: 10 })).toBe(back);
  });
  it('funde en un paso los cambios del mismo gesto', () => {
    let h = two;
    for (const exposure of [11, 12, 13]) h = commit(h, { exposure }, 'exposure');
    expect(h.past).toHaveLength(3);
    expect(undo(h).present).toEqual(two.present);
  });
  it('dos gestos seguidos sobre el mismo control son dos pasos', () => {
    const first = seal(commit(EMPTY_HISTORY, { exposure: 10 }, 'exposure'));
    expect(commit(first, { exposure: 20 }, 'exposure').past).toHaveLength(2);
  });
  it('un gesto que vuelve al inicio no deja paso', () => {
    let h = commit(EMPTY_HISTORY, { exposure: 10 }, 'exposure');
    h = commit(h, { exposure: 0 }, 'exposure');
    expect(h.past).toEqual([]);
    expect(commit(h, { exposure: 5 }, 'exposure').past).toHaveLength(1);
  });
  it('acepta cambios calculados a partir de la edición actual', () =>
    expect(commit(two, (e) => ({ exposure: e.exposure + 1 })).present.exposure).toBe(11));
  it('trata el recorte como un paso y compara sus valores', () => {
    const crop = { x: 1, y: 2, width: 30, height: 40 };
    const cut = commit(two, { crop });
    expect(commit(cut, { crop: { ...crop } })).toBe(cut);
    expect(undo(cut).present.crop).toBeNull();
    expect(redo(undo(cut)).present.crop).toEqual(crop);
  });
});
