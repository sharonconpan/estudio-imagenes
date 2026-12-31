import { useMemo, useState } from 'react';
import EditPanels from './components/EditPanels';
import PhotoList from './components/PhotoList';
import Toolbar from './components/Toolbar';
import Viewer from './components/Viewer';
import { useEdits } from './hooks/useEdits';
import { useExport } from './hooks/useExport';
import { useFolder } from './hooks/useFolder';
import { usePhotoImage } from './hooks/usePhotoImage';
import { usePreview } from './hooks/usePreview';
import { INITIAL, rotate } from './lib/edit';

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

  const select = (next: string) => {
    folder.select(next);
    setStatus('');
  };

  return (
    <div className="app">
      <Toolbar
        hasImage={!!image}
        busy={busy}
        status={status}
        onOpen={folder.openFolder}
        onRotate={(degrees) => update((e) => rotate(e, degrees))}
        onOriginal={setOriginal}
        onReset={() => update(INITIAL)}
        onExport={() => root && image && exportCurrent(root, path, image, edit)}
      />
      <PhotoList photos={photos} path={path} session={folder.session} onSelect={select} />
      <Viewer image={image} loading={!!current} canvas={canvas} />
      <EditPanels edit={edit} disabled={!image} onChange={update} />
    </div>
  );
}
