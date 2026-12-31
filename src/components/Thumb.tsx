import { useEffect, useRef, useState } from 'react';
import { Photo } from '../lib/folder';

/** Miniatura que solo lee el archivo cuando está visible. */
export default function Thumb({ photo, active, onSelect }: { photo: Photo; active: boolean; onSelect: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const [url, setUrl] = useState('');

  useEffect(() => {
    let created = '';
    let cancelled = false;
    const observer = new IntersectionObserver(async ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      try {
        const file = await photo.handle.getFile();
        if (cancelled) return;
        created = URL.createObjectURL(file);
        setUrl(created);
      } catch {
        // El archivo se movió; el siguiente escaneo lo quita.
      }
    });
    observer.observe(ref.current!);
    return () => {
      cancelled = true;
      observer.disconnect();
      if (created) URL.revokeObjectURL(created);
    };
  }, [photo.path]);

  return (
    <button ref={ref} className={active ? 'thumb active' : 'thumb'} onClick={onSelect} title={photo.path} aria-current={active || undefined}>
      {url && <img src={url} alt="" draggable={false} />}
      <span>{photo.path}</span>
    </button>
  );
}
