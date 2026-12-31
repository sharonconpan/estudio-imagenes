import { sameRect } from './crop';
import { Edit, EditChange, INITIAL } from './edit';

/** Historial de una foto. present es la edición que se ve. */
export interface History {
  past: Edit[];
  present: Edit;
  future: Edit[];
  /** Gesto en curso: sus cambios se funden en un solo paso. */
  group: string | null;
}

export const EMPTY_HISTORY: History = { past: [], present: INITIAL, future: [], group: null };

const same = (a: Edit, b: Edit) =>
  (Object.keys(a) as (keyof Edit)[]).every((key) => (key === 'crop' ? sameRect(a.crop, b.crop) : a[key] === b[key]));

export function commit(history: History, change: EditChange, group: string | null = null): History {
  const { past, present } = history;
  const next = { ...present, ...(typeof change === 'function' ? change(present) : change) };
  if (same(next, present)) return history; // sin cambios no hay paso, ni se pierde "rehacer"

  if (group !== null && group === history.group) {
    // Si el gesto vuelve a su punto de partida, el paso desaparece.
    if (same(next, past[past.length - 1])) return { past: past.slice(0, -1), present: next, future: [], group: null };
    return { past, present: next, future: [], group };
  }
  return { past: [...past, present], present: next, future: [], group };
}

/** Termina el gesto en curso: el siguiente cambio será un paso nuevo. */
export function seal(history: History): History {
  return history.group === null ? history : { ...history, group: null };
}

export function undo(history: History): History {
  const { past, present, future } = history;
  if (!past.length) return history;
  return { past: past.slice(0, -1), present: past[past.length - 1], future: [present, ...future], group: null };
}

export function redo(history: History): History {
  const { past, present, future } = history;
  if (!future.length) return history;
  return { past: [...past, present], present: future[0], future: future.slice(1), group: null };
}
