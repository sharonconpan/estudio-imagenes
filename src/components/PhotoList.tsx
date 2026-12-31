import { useEffect, useRef } from 'react';
import { Photo } from '../lib/folder';
import Thumb from './Thumb';

interface Props {
  photos: Photo[];
  path: string;
  session: number;
  onSelect: (path: string) => void;
}

export default function PhotoList({ photos, path, session, onSelect }: Props) {
  const list = useRef<HTMLElement>(null);

  // Al cambiar con el teclado, la miniatura activa sigue visible y conserva el foco.
  useEffect(() => {
    const active = list.current?.querySelector<HTMLElement>('.thumb.active');
    active?.scrollIntoView({ block: 'nearest' });
    if (list.current?.contains(document.activeElement)) active?.focus({ preventScroll: true });
  }, [path]);

  return (
    <nav aria-label="Fotos" ref={list}>
      {photos.length > 0 && <h2>{photos.length === 1 ? '1 foto' : `${photos.length} fotos`}</h2>}
      {photos.map((p) => (
        <Thumb key={`${session}/${p.path}`} photo={p} active={p.path === path} onSelect={() => onSelect(p.path)} />
      ))}
    </nav>
  );
}
