import { useState } from 'react';
import { photoCount, runSequential } from '../lib/batch';
import { Edit } from '../lib/edit';
import { canWrite, exportPhoto } from '../lib/export';
import { Photo } from '../lib/folder';

export interface Progress {
  done: number;
  total: number;
}

export function useExport(setStatus: (status: string) => void) {
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<Progress | null>(null);

  const run = async (root: FileSystemDirectoryHandle, task: () => Promise<void>) => {
    setBusy(true);
    try {
      if (!(await canWrite(root))) return setStatus('Sin permiso de escritura.');
      await task();
    } catch (e) {
      setStatus(`No se pudo exportar: ${(e as Error).message}`);
    } finally {
      setBusy(false);
      setProgress(null);
    }
  };

  const exportCurrent = (root: FileSystemDirectoryHandle, path: string, image: ImageBitmap, edit: Edit) =>
    run(root, async () => setStatus(`Guardado en ${await exportPhoto(root, path, image, edit)}`));

  /** Exporta de una en una, con la edición que cada foto tenía al empezar. */
  const exportMany = (root: FileSystemDirectoryHandle, items: { photo: Photo; edit: Edit }[]) =>
    run(root, async () => {
      setStatus('');
      const failures = await runSequential(
        items,
        async ({ photo, edit }) => {
          const image = await createImageBitmap(await photo.handle.getFile());
          try {
            await exportPhoto(root, photo.path, image, edit);
          } finally {
            image.close();
          }
        },
        (done) => setProgress({ done, total: items.length }),
      );
      const saved = items.length - failures.length;
      setStatus(
        failures.length
          ? `Exportadas ${saved} de ${items.length}. Fallaron: ${failures.map((f) => f.item.photo.path).join(', ')}`
          : `Exportadas ${photoCount(saved)} en editadas/`,
      );
    });

  return { busy, progress, exportCurrent, exportMany };
}
