import { useCallback, useEffect, useRef, useState } from 'react';
import { Adjustments, NEUTRAL } from './lib/adjust';
import { Photo, saveCopy, scanFolder } from './lib/folder';
import { render } from './lib/render';
import Thumb from './Thumb';

interface Edit extends Adjustments {
  rotation: number;
}

const INITIAL: Edit = { ...NEUTRAL, rotation: 0 };

const SLIDERS: [keyof Adjustments, string][] = [
  ['exposure', 'Exposición'],
  ['contrast', 'Contraste'],
  ['saturation', 'Saturación'],
  ['temperature', 'Temperatura'],
];

export default function App() {
  const [root, setRoot] = useState<FileSystemDirectoryHandle | null>(null);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [path, setPath] = useState('');
  const [image, setImage] = useState<ImageBitmap | null>(null);
  const [edits, setEdits] = useState<Record<string, Edit>>({});
  const [original, setOriginal] = useState(false);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const canvas = useRef<HTMLCanvasElement>(null);

  const current = photos.find((p) => p.path === path);
  const edit = edits[path] ?? INITIAL;
  const update = (changes: Partial<Edit>) => setEdits((all) => ({ ...all, [path]: { ...edit, ...changes } }));

  const openFolder = async () => {
    const picker = (window as any).showDirectoryPicker;
    if (!picker) return setStatus('Usa Chrome o Edge para abrir carpetas.');
    try {
      const dir: FileSystemDirectoryHandle = await picker();
      setStatus('Leyendo carpeta…');
      const found = await scanFolder(dir);
      setRoot(dir);
      setPhotos(found);
      setEdits({});
      setPath(found[0]?.path ?? '');
      setStatus(found.length ? '' : 'La carpeta no tiene imágenes compatibles.');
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

  useEffect(() => {
    let cancelled = false;
    setImage(null);
    if (!current) return;
    current.handle
      .getFile()
      .then((file) => createImageBitmap(file))
      .then((bitmap) => (cancelled ? bitmap.close() : setImage(bitmap)))
      .catch(() => !cancelled && setStatus(`No se pudo leer ${current.path}`));
    return () => {
      cancelled = true;
    };
  }, [root, path]);

  useEffect(() => () => image?.close(), [image]);

  const draw = useCallback(() => {
    if (!image || !canvas.current) return;
    render(canvas.current, image, original ? NEUTRAL : edit, edit.rotation, 1600);
  }, [image, edit, original]);

  useEffect(() => {
    const frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [draw]);

  const exportImage = async () => {
    if (!root || !image || !current) return;
    setBusy(true);
    try {
      const permission = await (root as any).requestPermission({ mode: 'readwrite' });
      if (permission !== 'granted') return setStatus('Sin permiso de escritura.');
      const full = document.createElement('canvas');
      render(full, image, edit, edit.rotation);
      const blob = await new Promise<Blob | null>((resolve) => full.toBlob(resolve, 'image/jpeg', 0.92));
      if (!blob) throw new Error('la imagen es demasiado grande');
      setStatus(`Guardado en ${await saveCopy(root, current.path, blob)}`);
    } catch (e) {
      setStatus(`No se pudo exportar: ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="app">
      <header>
        <button className="primary" onClick={openFolder}>Abrir carpeta</button>
        <button disabled={!image} onClick={() => update({ rotation: (edit.rotation + 270) % 360 })}>⟲ Girar</button>
        <button disabled={!image} onClick={() => update({ rotation: (edit.rotation + 90) % 360 })}>⟳ Girar</button>
        <button
          disabled={!image}
          onPointerDown={() => setOriginal(true)}
          onPointerUp={() => setOriginal(false)}
          onPointerLeave={() => setOriginal(false)}
        >
          Ver original
        </button>
        <button disabled={!image} onClick={() => update(INITIAL)}>Restablecer</button>
        <button disabled={!image || busy} onClick={exportImage}>{busy ? 'Exportando…' : 'Exportar JPG'}</button>
        <span role="status">{status}</span>
      </header>

      <nav aria-label="Imágenes">
        {photos.map((p) => (
          <Thumb key={`${root?.name}/${p.path}`} photo={p} active={p.path === path} onSelect={() => { setPath(p.path); setStatus(''); }} />
        ))}
      </nav>

      <main>
        {image ? <canvas ref={canvas} /> : <p>{current ? 'Cargando…' : 'Abre una carpeta para empezar.'}</p>}
      </main>

      <aside>
        {SLIDERS.map(([key, label]) => (
          <label key={key}>
            <span>{label} <b>{edit[key]}</b></span>
            <input
              type="range"
              min={-100}
              max={100}
              value={edit[key]}
              disabled={!image}
              onChange={(e) => update({ [key]: Number(e.target.value) })}
              onDoubleClick={() => update({ [key]: 0 })}
            />
          </label>
        ))}
      </aside>
    </div>
  );
}
