import { useCallback, useState } from 'react';
import { EditChange } from '../lib/edit';
import { commit, EMPTY_HISTORY, History, redo, seal, undo } from '../lib/history';

const EMPTY: Record<string, History> = {};

/** Ediciones por foto de la carpeta actual, con su historial. Todo cambio pasa por update. */
export function useEdits(session: number, path: string) {
  const [state, setState] = useState({ session, histories: EMPTY });
  // Al abrir otra carpeta las ediciones anteriores dejan de valer.
  const histories = state.session === session ? state.histories : EMPTY;
  const history = histories[path] ?? EMPTY_HISTORY;

  const applyTo = useCallback(
    (paths: string[], step: (history: History) => History) =>
      setState((previous) => {
        const all = previous.session === session ? previous.histories : EMPTY;
        const next = { ...all };
        let changed = false;
        for (const target of paths) {
          const before = all[target] ?? EMPTY_HISTORY;
          const after = step(before);
          if (after !== before) {
            next[target] = after;
            changed = true;
          }
        }
        return changed ? { session, histories: next } : previous;
      }),
    [session],
  );
  const apply = useCallback((step: (history: History) => History) => applyTo([path], step), [applyTo, path]);

  return {
    edit: history.present,
    editOf: (target: string) => (histories[target] ?? EMPTY_HISTORY).present,
    /** El mismo cambio en varias fotos; cada una lo guarda como un paso propio. */
    updateMany: useCallback(
      (paths: string[], change: EditChange) => applyTo(paths, (h) => commit(h, change)),
      [applyTo],
    ),
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    /** Los cambios seguidos con el mismo group cuentan como un solo paso. */
    update: useCallback((change: EditChange, group?: string) => apply((h) => commit(h, change, group)), [apply]),
    endGesture: useCallback(() => apply(seal), [apply]),
    undo: useCallback(() => apply(undo), [apply]),
    redo: useCallback(() => apply(redo), [apply]),
  };
}
