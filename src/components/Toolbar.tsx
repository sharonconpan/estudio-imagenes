import { ReactNode } from 'react';

interface Props {
  hasImage: boolean;
  busy: boolean;
  status: string;
  onOpen: () => void;
  onRotate: (degrees: number) => void;
  onOriginal: (show: boolean) => void;
  onReset: () => void;
  onExport: () => void;
  /** Acciones adicionales, antes del mensaje de estado. */
  children?: ReactNode;
}

export default function Toolbar(props: Props) {
  const { hasImage, busy, status, onOpen, onRotate, onOriginal, onReset, onExport, children } = props;
  return (
    <header>
      <button className="primary" onClick={onOpen}>Abrir carpeta</button>
      <button disabled={!hasImage} onClick={() => onRotate(-90)}>⟲ Girar</button>
      <button disabled={!hasImage} onClick={() => onRotate(90)}>⟳ Girar</button>
      <button
        disabled={!hasImage}
        onPointerDown={() => onOriginal(true)}
        onPointerUp={() => onOriginal(false)}
        onPointerLeave={() => onOriginal(false)}
      >
        Ver original
      </button>
      <button disabled={!hasImage} onClick={onReset}>Restablecer</button>
      <button disabled={!hasImage || busy} onClick={onExport}>{busy ? 'Exportando…' : 'Exportar JPG'}</button>
      {children}
      <span role="status">{status}</span>
    </header>
  );
}
