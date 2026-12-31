import { useCallback, useMemo, useState } from 'react';
import EditPanels from './components/EditPanels';
import EmptyState from './components/EmptyState';
import Histogram from './components/Histogram';
import { FolderIcon, RedoIcon, UndoIcon } from './components/icons';
import Panel from './components/Panel';
import PhotoList from './components/PhotoList';
import Toolbar from './components/Toolbar';
import Viewer from './components/Viewer';
import { useEdits } from './hooks/useEdits';
import { useExport } from './hooks/useExport';
import { useFolder } from './hooks/useFolder';
import { useFolderDrop } from './hooks/useFolderDrop';
import { usePhotoImage } from './hooks/usePhotoImage';
import { usePreview } from './hooks/usePreview';
import { useShortcuts } from './hooks/useShortcuts';
import { useZoom } from './hooks/useZoom';
import { autoAdjust } from './lib/auto';
import { outputSize } from './lib/crop';
import { INITIAL, rotate } from './lib/edit';
import { canvasHistogram, Histogram as HistogramData } from './lib/histogram';

export default function App() {
  const [original, setOriginal] = useState(false);
  const [status, setStatus] = useState('');
  const folder = useFolder(setStatus);
  const { root, photos, current, path } = folder;
  const dragging = useFolderDrop(folder.load, setStatus);
  const { edit, update, endGesture, undo, redo, canUndo, canRedo } = useEdits(folder.session, path);
  const image = usePhotoImage(current, folder.session, setStatus);
  const shown = useMemo(
    () => (original ? { ...INITIAL, rotation: edit.rotation, crop: edit.crop } : edit),
    [original, edit],
  );
  const zoom = useZoom(image, image ? outputSize(image, shown) : null);
  const [histogram, setHistogram] = useState<HistogramData | null>(null);
  const onRender = useCallback((drawn: HTMLCanvasElement) => setHistogram(canvasHistogram(drawn)), []);
  const canvas = usePreview(image, shown, zoom.maxSide, onRender);
  const { busy, exportCurrent } = useExport(setStatus);

  const select = (next: string) => {
    folder.select(next);
    setStatus('');
  };

  const step = (offset: number) => {
    const next = photos[photos.findIndex((p) => p.path === path) + offset];
    if (next) select(next.path);
  };
  // Los que modifican o miran la foto no hacen nada hasta que está cargada.
  const withImage = (action: () => void) => () => {
    if (image) action();
  };

  useShortcuts({
    arrowleft: { press: () => step(-1), repeat: true },
    arrowright: { press: () => step(1), repeat: true },
    'mod+z': { press: withImage(undo), repeat: true },
    'mod+y': { press: withImage(redo), repeat: true },
    'mod+shift+z': { press: withImage(redo), repeat: true },
    r: { press: withImage(() => update((e) => rotate(e, 90))) },
    0: { press: withImage(() => update(INITIAL)) },
    '\\': { press: withImage(() => setOriginal(true)), release: () => setOriginal(false) },
    '+': { press: withImage(zoom.zoomIn), repeat: true },
    '-': { press: withImage(zoom.zoomOut), repeat: true },
  });

  const openButton = (
    <button className="primary" onClick={folder.openFolder}>
      <FolderIcon /> Abrir carpeta
    </button>
  );
  const placeholder = current ? (
    <p className="loading">Cargando…</p>
  ) : root ? (
    <EmptyState title="No hay imágenes en esta carpeta">
      <p>Añade fotos JPG, PNG, WebP, GIF, BMP o AVIF, o abre otra carpeta. Las nuevas aparecen solas.</p>
      {openButton}
    </EmptyState>
  ) : (
    <EmptyState title="Abre una carpeta para empezar">
      <p>También puedes arrastrarla y soltarla aquí.</p>
      <p>Tus fotos no salen de tu equipo. Las copias editadas se guardan en editadas/.</p>
      <p>
        Atajos: <kbd>←</kbd> <kbd>→</kbd> cambiar de foto, <kbd>R</kbd> girar, <kbd>0</kbd> restablecer,{' '}
        <kbd>\</kbd> ver original, <kbd>+</kbd> <kbd>-</kbd> zoom, <kbd>Ctrl</kbd>+<kbd>Z</kbd> deshacer, <kbd>Ctrl</kbd>+<kbd>Y</kbd> rehacer.
      </p>
      {openButton}
    </EmptyState>
  );

  return (
    <div className="app">
      <Toolbar
        hasImage={!!image}
        busy={busy}
        status={status}
        onOpen={folder.openFolder}
        onOriginal={setOriginal}
        onReset={() => update(INITIAL)}
        onExport={() => root && image && exportCurrent(root, path, image, edit)}
      >
        <button disabled={!image || !canUndo} onClick={undo} aria-label="Deshacer" title="Deshacer (Ctrl+Z)">
          <UndoIcon />
        </button>
        <button disabled={!image || !canRedo} onClick={redo} aria-label="Rehacer" title="Rehacer (Ctrl+Y o Ctrl+Shift+Z)">
          <RedoIcon />
        </button>
      </Toolbar>
      <PhotoList photos={photos} path={path} session={folder.session} onSelect={select} />
      <Viewer image={image} canvas={canvas} zoom={zoom} placeholder={placeholder} />
      <EditPanels
        edit={edit}
        disabled={!image}
        onChange={update}
        onGestureEnd={endGesture}
        header={
          <Panel title="Histograma">
            <Histogram data={image ? histogram : null} />
            <button
              className="auto"
              disabled={!image}
              onClick={() => image && update(autoAdjust(image, edit.crop))}
              title="Calcula exposición y contraste a partir de la foto original"
            >
              Auto
            </button>
          </Panel>
        }
      />
      {dragging && <div className="drop-hint">Suelta la carpeta para abrirla</div>}
    </div>
  );
}
