import { ReactNode, useEffect, useRef } from 'react';
import { Selection } from '../hooks/useSelection';
import { photoCount } from '../lib/batch';
import { Photo } from '../lib/folder';
import Thumb from './Thumb';

interface Props {
  photos: Photo[];
  path: string;
  session: number;
  selection: Selection;
  onSelect: (path: string) => void;
  /** Acciones sobre varias fotos, encima de la lista. */
  children?: ReactNode;
}

export default function PhotoList({ photos, path, session, selection, onSelect, children }: Props) {
  const list = useRef<HTMLElement>(null);

  // Al cambiar con el teclado, la miniatura activa sigue visible y conserva el foco.
  useEffect(() => {
    const active = list.current?.querySelector<HTMLElement>('.thumb.active');
    active?.scrollIntoView({ block: 'nearest' });
    if (list.current?.contains(document.activeElement)) active?.focus({ preventScroll: true });
  }, [path]);

  return (
    <nav aria-label="Fotos" ref={list}>
      {photos.length > 0 && (
        <>
          <h2>{photoCount(photos.length)}</h2>
          {children}
        </>
      )}
      {photos.map((p) => (
        <Thumb
          key={`${session}/${p.path}`}
          photo={p}
          active={p.path === path}
          checked={selection.has(p.path)}
          onSelect={() => onSelect(p.path)}
          onToggle={() => selection.toggle(p.path)}
        />
      ))}
    </nav>
  );
}
