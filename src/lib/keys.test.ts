import { describe, expect, it } from 'vitest';
import { FocusedControl, KeyPress, shortcutId } from './keys';

const press = (key: string, changes: Partial<KeyPress> = {}): KeyPress => ({
  key,
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  shiftKey: false,
  altGraph: false,
  ...changes,
});
const body: FocusedControl = { tag: 'BODY' };
const range: FocusedControl = { tag: 'INPUT', type: 'range' };

describe('shortcutId', () => {
  it('reconoce teclas sueltas', () => expect(shortcutId(press('R'), body)).toBe('r'));
  it('distingue los atajos con Ctrl para no pisar los del navegador', () =>
    expect(shortcutId(press('r', { ctrlKey: true }), body)).toBe('mod+r'));
  it('distingue Ctrl+Shift+Z de Ctrl+Z, también con el deslizador enfocado', () => {
    expect(shortcutId(press('Z', { ctrlKey: true, shiftKey: true }), range)).toBe('mod+shift+z');
    expect(shortcutId(press('z', { ctrlKey: true }), range)).toBe('mod+z');
    expect(shortcutId(press('+', { shiftKey: true }), body)).toBe('+');
  });
  it('deja las flechas al deslizador enfocado', () => {
    expect(shortcutId(press('ArrowLeft'), range)).toBeNull();
    expect(shortcutId(press('r'), range)).toBe('r');
  });
  it('no interfiere al escribir', () => expect(shortcutId(press('0'), { tag: 'INPUT', type: 'text' })).toBeNull());
  it('ignora Alt+flecha', () => expect(shortcutId(press('ArrowLeft', { altKey: true }), body)).toBeNull());
  it('acepta "\\" escrito con AltGr', () =>
    expect(shortcutId(press('\\', { ctrlKey: true, altKey: true }), body)).toBe('\\'));
});
