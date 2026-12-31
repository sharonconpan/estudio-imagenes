import { ReactNode } from 'react';
import { Progress } from '../hooks/useExport';
import { ExportIcon, EyeIcon, FolderIcon, ResetIcon } from './icons';

interface Props {
  hasImage: boolean;
  busy: boolean;
  status: string;
  /** Avance de la exportación de varias fotos. */
  progress: Progress | null;
  onOpen: () => void;
  onOriginal: (show: boolean) => void;
  onReset: () => void;
  onExport: () => void;
  /** Acciones adicionales, junto a Restablecer. */
  children?: ReactNode;
}

export default function Toolbar(props: Props) {
  const { hasImage, busy, status, progress, onOpen, onOriginal, onReset, onExport, children } = props;
  return (
    <header>
      <h1>Estudio de imágenes</h1>
      <button onClick={onOpen}>
        <FolderIcon /> Abrir carpeta
      </button>
      <button
        disabled={!hasImage}
        onPointerDown={() => onOriginal(true)}
        onPointerUp={() => onOriginal(false)}
        onPointerLeave={() => onOriginal(false)}
        onPointerCancel={() => onOriginal(false)}
        title="Mantén pulsado para comparar (\)"
      >
        <EyeIcon /> Ver original
      </button>
      <button disabled={!hasImage} onClick={onReset} title="Restablecer (0)">
        <ResetIcon /> Restablecer
      </button>
      {children}
      <span role="status">
        {progress ? `Exportando ${Math.min(progress.done + 1, progress.total)} de ${progress.total}…` : status}
      </span>
      {progress && <progress aria-label="Progreso de la exportación" max={progress.total} value={progress.done} />}
      <button className="primary" disabled={!hasImage || busy} onClick={onExport}>
        <ExportIcon /> {busy ? 'Exportando…' : 'Exportar JPG'}
      </button>
    </header>
  );
}
