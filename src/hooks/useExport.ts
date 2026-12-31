import { useState } from 'react';
import { Edit } from '../lib/edit';
import { canWrite, exportPhoto } from '../lib/export';

export function useExport(setStatus: (status: string) => void) {
  const [busy, setBusy] = useState(false);

  const exportCurrent = async (root: FileSystemDirectoryHandle, path: string, image: ImageBitmap, edit: Edit) => {
    setBusy(true);
    try {
      if (!(await canWrite(root))) return setStatus('Sin permiso de escritura.');
      setStatus(`Guardado en ${await exportPhoto(root, path, image, edit)}`);
    } catch (e) {
      setStatus(`No se pudo exportar: ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  };

  return { busy, exportCurrent };
}
