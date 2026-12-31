import { Photo } from '../lib/folder';
import Thumb from './Thumb';

interface Props {
  photos: Photo[];
  path: string;
  session: number;
  onSelect: (path: string) => void;
}

export default function PhotoList({ photos, path, session, onSelect }: Props) {
  return (
    <nav aria-label="Fotos">
      {photos.length > 0 && <h2>{photos.length === 1 ? '1 foto' : `${photos.length} fotos`}</h2>}
      {photos.map((p) => (
        <Thumb key={`${session}/${p.path}`} photo={p} active={p.path === path} onSelect={() => onSelect(p.path)} />
      ))}
    </nav>
  );
}
