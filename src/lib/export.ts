import { Edit } from './edit';
import { saveCopy } from './folder';
import { render } from './render';

export async function canWrite(root: FileSystemDirectoryHandle): Promise<boolean> {
  return (await (root as any).requestPermission({ mode: 'readwrite' })) === 'granted';
}

/** Aplica la edición a tamaño completo y guarda el JPG. Devuelve la ruta creada. */
export async function exportPhoto(
  root: FileSystemDirectoryHandle,
  path: string,
  image: ImageBitmap,
  edit: Edit,
): Promise<string> {
  const full = document.createElement('canvas');
  render(full, image, edit);
  const blob = await new Promise<Blob | null>((resolve) => full.toBlob(resolve, 'image/jpeg', 0.92));
  if (!blob) throw new Error('la imagen es demasiado grande');
  return saveCopy(root, path, blob);
}
