import { useState } from 'react';
import { Photo } from '../lib/folder';

const NONE: ReadonlySet<string> = new Set();

/** Fotos marcadas de la carpeta actual, en el orden de la lista. */
export function useSelection(session: number, photos: Photo[]) {
  const [state, setState] = useState({ session, paths: NONE });
  const paths = state.session === session ? state.paths : NONE;
  const selected = photos.filter((p) => paths.has(p.path));
  const set = (next: ReadonlySet<string>) => setState({ session, paths: next });

  return {
    selected,
    has: (path: string) => paths.has(path),
    toggle: (path: string) => {
      const next = new Set(paths);
      if (!next.delete(path)) next.add(path);
      set(next);
    },
    selectAll: () => set(new Set(photos.map((p) => p.path))),
    clear: () => set(NONE),
  };
}

export type Selection = ReturnType<typeof useSelection>;
