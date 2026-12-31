import { useCallback, useState } from 'react';
import { Edit, EditChange, INITIAL } from '../lib/edit';

const EMPTY: Record<string, Edit> = {};

/** Ediciones por foto de la carpeta actual. Todo cambio pasa por update. */
export function useEdits(session: number, path: string) {
  const [state, setState] = useState({ session, edits: EMPTY });
  // Al abrir otra carpeta las ediciones anteriores dejan de valer.
  const edits = state.session === session ? state.edits : EMPTY;

  const update = useCallback(
    (change: EditChange) =>
      setState((previous) => {
        const all = previous.session === session ? previous.edits : EMPTY;
        const edit = all[path] ?? INITIAL;
        const next = { ...edit, ...(typeof change === 'function' ? change(edit) : change) };
        return { session, edits: { ...all, [path]: next } };
      }),
    [session, path],
  );

  return { edit: edits[path] ?? INITIAL, edits, update };
}
