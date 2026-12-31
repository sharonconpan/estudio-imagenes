import { useMemo, useState } from 'react';
import { useEdits } from './hooks/useEdits';
import { useExport } from './hooks/useExport';
import { useFolder } from './hooks/useFolder';
import { usePhotoImage } from './hooks/usePhotoImage';
import { usePreview } from './hooks/usePreview';
import { Adjustments } from './lib/adjust';
import { INITIAL, rotate } from './lib/edit';
import Thumb from './Thumb';

const SLIDERS: [keyof Adjustments, string][] = [
  ['exposure', 'Exposición'],
  ['contrast', 'Contraste'],
  ['saturation', 'Saturación'],
  ['temperature', 'Temperatura'],
];

export default function App() {
  const [original, setOriginal] = useState(false);
  const [status, setStatus] = useState('');
  const folder = useFolder(setStatus);
  const { root, photos, current, path } = folder;
  const { edit, update } = useEdits(folder.session, path);
  const image = usePhotoImage(current, folder.session, setStatus);
  const shown = useMemo(() => (original ? { ...INITIAL, rotation: edit.rotation } : edit), [original, edit]);
  const canvas = usePreview(image, shown, 1600);
  const { busy, exportCurrent } = useExport(setStatus);

  return (
    <div className="app">
      <header>
        <button className="primary" onClick={folder.openFolder}>Abrir carpeta</button>
        <button disabled={!image} onClick={() => update((e) => rotate(e, -90))}>⟲ Girar</button>
        <button disabled={!image} onClick={() => update((e) => rotate(e, 90))}>⟳ Girar</button>
        <button
          disabled={!image}
          onPointerDown={() => setOriginal(true)}
          onPointerUp={() => setOriginal(false)}
          onPointerLeave={() => setOriginal(false)}
        >
          Ver original
        </button>
        <button disabled={!image} onClick={() => update(INITIAL)}>Restablecer</button>
        <button disabled={!image || busy} onClick={() => root && image && exportCurrent(root, path, image, edit)}>{busy ? 'Exportando…' : 'Exportar JPG'}</button>
        <span role="status">{status}</span>
      </header>

      <nav aria-label="Imágenes">
        {photos.map((p) => (
          <Thumb key={`${folder.session}/${p.path}`} photo={p} active={p.path === path} onSelect={() => { folder.select(p.path); setStatus(''); }} />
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
