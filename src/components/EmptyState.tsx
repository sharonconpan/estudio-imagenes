import { ReactNode } from 'react';
import { PhotoIcon } from './icons';

export default function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="empty">
      <PhotoIcon />
      <h2>{title}</h2>
      {children}
    </div>
  );
}
