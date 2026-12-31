import { useCallback, useMemo, useState } from 'react';
import CropOverlay from './components/CropOverlay';
import CropPanel from './components/CropPanel';
import BatchBar from './components/BatchBar';
import EditPanels from './components/EditPanels';
import EmptyState from './components/EmptyState';
import Histogram from './components/Histogram';
import { FolderIcon, RedoIcon, UndoIcon } from './components/icons';
import Panel from './components/Panel';
import PhotoList from './components/PhotoList';
import Toolbar from './components/Toolbar';
import Viewer from './components/Viewer';
import { useCrop } from './hooks/useCrop';
import { useEdits } from './hooks/useEdits';
import { useExport } from './hooks/useExport';
import { useFolder } from './hooks/useFolder';
import { useFolderDrop } from './hooks/useFolderDrop';
import { useSelection } from './hooks/useSelection';
import { usePhotoImage } from './hooks/usePhotoImage';
import { usePreview } from './hooks/usePreview';
import { useShortcuts } from './hooks/useShortcuts';
import { useZoom } from './hooks/useZoom';
import { autoAdjust } from './lib/auto';
import { photoCount } from './lib/batch';
import { outputSize } from './lib/crop';
import { applyLook, INITIAL, Look, pickLook, rotate } from './lib/edit';
import { canvasHistogram, Histogram as HistogramData } from './lib/histogram';

export default function App() {
  const [original, setOriginal] = useState(false);
  const [status, setStatus] = useState('');
  const folder = useFolder(setStatus);
  const { root, photos, current, path } = folder;
  const dragging = useFolderDrop(folder.load, setStatus);
  const { edit, editOf, update, updateMany, endGesture, undo, redo, canUndo, canRedo } = useEdits(folder.session, path);
  const image = usePhotoImage(current, folder.session, setStatus);
  const crop = useCrop(image, edit, update);
  const cropping = crop.active;
  // Al recortar se ve la foto entera; "ver original" conserva el giro, el espejo y el recorte.
  const shown = useMemo(() => {
    const { rotation, flipX, flipY, crop } = edit;
    const base = original ? { ...INITIAL, rotation, flipX, flipY, crop } : edit;
    return cropping ? { ...base, crop: null } : base;
  }, [original, edit, cropping]);
  const zoom = useZoom(image, image ? outputSize(image, shown) : null);
  const [histogram, setHistogram] = useState<HistogramData | null>(null);
  const onRender = useCallback((drawn: HTMLCanvasElement) => setHistogram(canvasHistogram(drawn)), []);
  const canvas = usePreview(image, shown, zoom.maxSide, cropping ? undefined : onRender);
  const { busy, progress, exportCurrent, exportMany } = useExport(setStatus);
  const selection = useSelection(folder.session, photos);
  const [copied, setCopied] = useState<Look | null>(null);
  const [withMirror, setWithMirror] = useState(false);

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
  // Las ediciones se bloquean además mientras hay un recorte sin aplicar.
  const canEdit = !!image && !cropping;
  const whenEditable = (action: () => void) => () => {
    if (canEdit) action();
  };
  const startCrop = () => {
    zoom.fit();
    crop.start();
  };
  const endCrop = (action: () => void) => () => {
    action();
    zoom.fit();
  };
  const cropControls = { ...crop, apply: endCrop(crop.apply), cancel: endCrop(crop.cancel) };

  useShortcuts({
    arrowleft: { press: () => step(-1), repeat: true },
    arrowright: { press: () => step(1), repeat: true },
    'mod+z': { press: whenEditable(undo), repeat: true },
    'mod+y': { press: whenEditable(redo), repeat: true },
    'mod+shift+z': { press: whenEditable(redo), repeat: true },
    r: { press: whenEditable(() => update((e) => rotate(e, 90))) },
    0: { press: whenEditable(() => update(INITIAL)) },
    escape: { press: () => cropping && cropControls.cancel() },
    '\\': { press: withImage(() => setOriginal(true)), release: () => setOriginal(false) },
    '+': { press: withImage(zoom.zoomIn), repeat: true },
    '-': { press: withImage(zoom.zoomOut), repeat: true },
  });

  const copyLook = () => {
    setCopied(pickLook(edit, withMirror));
    setStatus(`Ajustes copiados de ${path}`);
  };
  const applyTo = (look: Look, targets: string[]) => {
    updateMany(targets, applyLook(look));
    setStatus(`Ajustes aplicados a ${photoCount(targets.length)}`);
  };
  const paste = () => {
    const marked = selection.selected.map((p) => p.path);
    if (copied) applyTo(copied, marked.length ? marked : [path]);
  };
  const exportSelected = () => {
    if (root) exportMany(root, selection.selected.map((photo) => ({ photo, edit: editOf(photo.path) })));
  };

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
        hasImage={canEdit}
        busy={busy}
        status={status}
        progress={progress}
        onOpen={folder.openFolder}
        onOriginal={setOriginal}
        onReset={() => update(INITIAL)}
        onExport={() => root && image && exportCurrent(root, path, image, edit)}
      >
        <button disabled={!canEdit || !canUndo} onClick={undo} aria-label="Deshacer" title="Deshacer (Ctrl+Z)">
          <UndoIcon />
        </button>
        <button disabled={!canEdit || !canRedo} onClick={redo} aria-label="Rehacer" title="Rehacer (Ctrl+Y o Ctrl+Shift+Z)">
          <RedoIcon />
        </button>
      </Toolbar>
      <PhotoList photos={photos} path={path} session={folder.session} selection={selection} onSelect={select}>
        <BatchBar
          total={photos.length}
          selection={selection}
          canEdit={canEdit}
          busy={busy}
          hasCopy={!!copied}
          onCopy={copyLook}
          onPaste={paste}
          onApplyAll={() => applyTo(pickLook(edit, withMirror), photos.map((p) => p.path))}
          withMirror={withMirror}
          onWithMirror={setWithMirror}
          onExport={exportSelected}
        />
      </PhotoList>
      <Viewer
        image={image}
        canvas={canvas}
        zoom={zoom}
        placeholder={placeholder}
        overlay={cropping && <CropOverlay crop={crop} />}
      />
      <EditPanels
        image={image}
        edit={edit}
        disabled={!canEdit}
        onChange={update}
        onGestureEnd={endGesture}
        header={
          <>
            <Panel title="Histograma">
              <Histogram data={image ? histogram : null} />
              <button
                className="wide"
                disabled={!canEdit}
                onClick={() => image && update(autoAdjust(image, edit.crop))}
                title="Calcula exposición y contraste a partir de la foto original"
              >
                Auto
              </button>
            </Panel>
            <CropPanel crop={cropControls} disabled={!image} onStart={startCrop} />
          </>
        }
      />
      {dragging && <div className="drop-hint">Suelta la carpeta para abrirla</div>}
    </div>
  );
}
