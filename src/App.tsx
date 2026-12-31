import { useMemo, useState } from 'react';
import EditPanels from './components/EditPanels';
import EmptyState from './components/EmptyState';
import { FolderIcon } from './components/icons';
import PhotoList from './components/PhotoList';
import Toolbar from './components/Toolbar';
import Viewer from './components/Viewer';
import { useEdits } from './hooks/useEdits';
import { useExport } from './hooks/useExport';
import { useFolder } from './hooks/useFolder';
import { useFolderDrop } from './hooks/useFolderDrop';
import { usePhotoImage } from './hooks/usePhotoImage';
import { usePreview } from './hooks/usePreview';
import { useZoom } from './hooks/useZoom';
import { INITIAL } from './lib/edit';

export default function App() {
  const [original, setOriginal] = useState(false);
  const [status, setStatus] = useState('');
  const folder = useFolder(setStatus);
  const { root, photos, current, path } = folder;
  const dragging = useFolderDrop(folder.load, setStatus);
  const { edit, update } = useEdits(folder.session, path);
  const image = usePhotoImage(current, folder.session, setStatus);
  const shown = useMemo(() => (original ? { ...INITIAL, rotation: edit.rotation } : edit), [original, edit]);
  const zoom = useZoom(image, edit.rotation);
  const canvas = usePreview(image, shown, zoom.maxSide);
  const { busy, exportCurrent } = useExport(setStatus);

  const select = (next: string) => {
    folder.select(next);
    setStatus('');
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
      />
      <PhotoList photos={photos} path={path} session={folder.session} onSelect={select} />
      <Viewer image={image} canvas={canvas} zoom={zoom} placeholder={placeholder} />
      <EditPanels edit={edit} disabled={!image} onChange={update} />
      {dragging && <div className="drop-hint">Suelta la carpeta para abrirla</div>}
    </div>
  );
}
