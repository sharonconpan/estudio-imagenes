import { useEffect, useState } from 'react';
import { Photo } from '../lib/folder';

/** Decodifica la foto seleccionada y libera la anterior. */
export function usePhotoImage(photo: Photo | undefined, session: number, onError: (message: string) => void) {
  const key = photo ? `${session}/${photo.path}` : '';
  const [loaded, setLoaded] = useState<{ key: string; bitmap: ImageBitmap } | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoaded(null);
    if (!photo) return;
    photo.handle
      .getFile()
      .then((file) => createImageBitmap(file))
      .then((bitmap) => (cancelled ? bitmap.close() : setLoaded({ key, bitmap })))
      .catch(() => !cancelled && onError(`No se pudo leer ${photo.path}`));
    return () => {
      cancelled = true;
    };
  }, [key]);

  useEffect(() => () => loaded?.bitmap.close(), [loaded]);

  // Evita mostrar o exportar la foto anterior mientras llega la nueva.
  return loaded?.key === key ? loaded.bitmap : null;
}
