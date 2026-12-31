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
    <nav>
      {photos.map((p) => (
        <Thumb key={`${session}/${p.path}`} photo={p} active={p.path === path} onSelect={() => onSelect(p.path)} />
      ))}
    </nav>
  );
}
