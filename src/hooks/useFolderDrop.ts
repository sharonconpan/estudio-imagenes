import { useEffect, useRef, useState } from 'react';

/** Permite soltar una carpeta en cualquier punto de la ventana. */
export function useFolderDrop(
  onFolder: (dir: FileSystemDirectoryHandle) => void,
  onError: (message: string) => void,
) {
  const [dragging, setDragging] = useState(false);
  const callbacks = useRef({ onFolder, onError });
  callbacks.current = { onFolder, onError };

  useEffect(() => {
    const hasFiles = (e: DragEvent) => !!e.dataTransfer?.types.includes('Files');

    const over = (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault(); // sin esto el navegador no permite soltar
      e.dataTransfer!.dropEffect = 'copy';
      setDragging(true);
    };

    const leave = (e: DragEvent) => {
      if (!e.relatedTarget) setDragging(false); // salió de la ventana
    };

    const drop = async (e: DragEvent) => {
      if (!hasFiles(e)) return;
      e.preventDefault();
      setDragging(false);
      // Los manejadores hay que pedirlos antes del primer await; después la lista se vacía.
      const requests = Array.from(e.dataTransfer!.items)
        .filter((item) => item.kind === 'file')
        .map((item) => (item as any).getAsFileSystemHandle?.() as Promise<FileSystemHandle | null> | undefined);
      if (requests.some((r) => !r)) return callbacks.current.onError('Usa Chrome o Edge para soltar carpetas.');
      try {
        const dir = (await Promise.all(requests)).find((h) => h?.kind === 'directory');
        if (dir) callbacks.current.onFolder(dir as FileSystemDirectoryHandle);
        else callbacks.current.onError('Suelta una carpeta, no archivos sueltos.');
      } catch (error) {
        callbacks.current.onError(`No se pudo abrir: ${(error as Error).message}`);
      }
    };

    const end = () => setDragging(false);

    window.addEventListener('dragenter', over);
    window.addEventListener('dragover', over);
    window.addEventListener('dragleave', leave);
    window.addEventListener('drop', drop);
    window.addEventListener('dragend', end);
    return () => {
      window.removeEventListener('dragenter', over);
      window.removeEventListener('dragover', over);
      window.removeEventListener('dragleave', leave);
      window.removeEventListener('drop', drop);
      window.removeEventListener('dragend', end);
    };
  }, []);

  return dragging;
}
