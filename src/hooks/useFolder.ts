import { useEffect, useRef, useState } from 'react';
import { Photo, scanFolder } from '../lib/folder';

/** Carpeta abierta, lista de fotos y foto seleccionada. */
export function useFolder(setStatus: (status: string) => void) {
  const [root, setRoot] = useState<FileSystemDirectoryHandle | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [path, setPath] = useState('');
  // Cambia con cada carpeta abierta, aunque se llame igual que la anterior.
  const [session, setSession] = useState(0);
  const latest = useRef(0);

  const load = async (dir: FileSystemDirectoryHandle) => {
    const request = ++latest.current;
    try {
      setStatus('Leyendo carpeta…');
      const found = await scanFolder(dir);
      if (request !== latest.current) return;
      setRoot(dir);
      setPhotos(found);
      setSession(request);
      setPath(found[0]?.path ?? '');
      setStatus(found.length ? '' : 'La carpeta no tiene imágenes compatibles.');
    } catch (e) {
      if (request === latest.current) setStatus(`No se pudo abrir: ${(e as Error).message}`);
    }
  };

  const openFolder = async () => {
    const picker = (window as any).showDirectoryPicker;
    if (!picker) return setStatus('Usa Chrome o Edge para abrir carpetas.');
    try {
      await load(await picker());
    } catch (e) {
      if ((e as DOMException).name !== 'AbortError') setStatus(`No se pudo abrir: ${(e as Error).message}`);
    }
  };

  // Detecta fotos nuevas o eliminadas cada 5 s.
  useEffect(() => {
    if (!root) return;
    let cancelled = false;
    let timer: number;
    const rescan = async () => {
      try {
        const found = await scanFolder(root);
        if (cancelled) return;
        setPhotos(found);
        setPath((p) => (found.some((f) => f.path === p) ? p : (found[0]?.path ?? '')));
      } catch (e) {
        if (!cancelled) setStatus(`No se pudo releer la carpeta: ${(e as Error).message}`);
      }
      if (!cancelled) timer = window.setTimeout(rescan, 5000);
    };
    timer = window.setTimeout(rescan, 5000);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [root]);

  const current = photos.find((p) => p.path === path);

  return { root, photos, current, path, session, select: setPath, openFolder, load };
}
