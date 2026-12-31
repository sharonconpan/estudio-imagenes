export interface KeyPress {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
  altGraph: boolean;
}

export interface FocusedControl {
  tag: string;
  type?: string;
  editable?: boolean;
  /** Región con desplazamiento horizontal pendiente. */
  scrollsSideways?: boolean;
}

const NON_TEXT_INPUTS = ['range', 'checkbox', 'radio', 'button', 'submit', 'reset'];

/**
 * Nombre del atajo pulsado (por ejemplo "r", "mod+z" o "mod+shift+z"), o null si la tecla
 * pertenece al navegador o al control enfocado.
 */
export function shortcutId(press: KeyPress, focused: FocusedControl): string | null {
  const { key } = press;
  // En teclados en español "\" se escribe con AltGr, que Windows informa como Ctrl+Alt.
  const altGr = press.altGraph || (press.ctrlKey && press.altKey);
  if (press.altKey && !altGr && key !== '\\') return null;

  const { tag, type = 'text', editable, scrollsSideways } = focused;
  if (editable || tag === 'TEXTAREA' || tag === 'SELECT') return null;
  if (tag === 'INPUT' && !NON_TEXT_INPUTS.includes(type)) return null;
  const usesArrows = scrollsSideways || (tag === 'INPUT' && (type === 'range' || type === 'radio'));
  if (usesArrows && key.startsWith('Arrow')) return null;

  const mod = (press.ctrlKey || press.metaKey) && !altGr;
  // Shift solo cuenta con Ctrl: sueltas, teclas como "+" ya lo necesitan para escribirse.
  const prefix = mod ? (press.shiftKey ? 'mod+shift+' : 'mod+') : '';
  return prefix + key.toLowerCase();
}
