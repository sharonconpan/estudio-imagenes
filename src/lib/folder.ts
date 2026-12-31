export const OUTPUT_DIR = 'editadas';
const IMAGE = /\.(jpe?g|png|webp|gif|bmp|avif)$/i;

export interface Photo {
  path: string;
  handle: FileSystemFileHandle;
}

/** Recorre la carpeta y sus subcarpetas, omitiendo la de exportación. */
export async function scanFolder(dir: FileSystemDirectoryHandle, prefix = ''): Promise<Photo[]> {
  const photos: Photo[] = [];
  for await (const [name, entry] of (dir as any).entries() as AsyncIterable<[string, FileSystemHandle]>) {
    if (entry.kind === 'directory') {
      if (name === OUTPUT_DIR || name.startsWith('.') || name === 'node_modules') continue;
      photos.push(...(await scanFolder(entry as FileSystemDirectoryHandle, `${prefix}${name}/`)));
    } else if (IMAGE.test(name)) {
      photos.push({ path: prefix + name, handle: entry as FileSystemFileHandle });
    }
  }
  return photos.sort((a, b) => a.path.localeCompare(b.path, undefined, { numeric: true }));
}

/** Guarda en editadas/ sin sobrescribir archivos existentes. */
export async function saveCopy(root: FileSystemDirectoryHandle, path: string, blob: Blob): Promise<string> {
  const out = await root.getDirectoryHandle(OUTPUT_DIR, { create: true });
  const base = path.replace(/\//g, '_').replace(/\.[^.]+$/, '');
  let name = `${base}.jpg`;
  for (let n = 2; await exists(out, name); n++) name = `${base}_${n}.jpg`;
  const writable = await (await out.getFileHandle(name, { create: true })).createWritable();
  await writable.write(blob);
  await writable.close();
  return `${OUTPUT_DIR}/${name}`;
}

async function exists(dir: FileSystemDirectoryHandle, name: string): Promise<boolean> {
  try {
    await dir.getFileHandle(name);
    return true;
  } catch (e) {
    if ((e as DOMException).name === 'NotFoundError') return false;
    throw e;
  }
}
