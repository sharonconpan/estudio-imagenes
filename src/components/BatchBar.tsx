import { Selection } from '../hooks/useSelection';

interface Props {
  total: number;
  selection: Selection;
  /** La foto actual está cargada y no se está recortando. */
  canEdit: boolean;
  busy: boolean;
  hasCopy: boolean;
  onCopy: () => void;
  onPaste: () => void;
  onApplyAll: () => void;
  onExport: () => void;
  withMirror: boolean;
  onWithMirror: (value: boolean) => void;
}

export default function BatchBar(props: Props) {
  const { total, selection, canEdit, busy, hasCopy } = props;
  const count = selection.selected.length;

  return (
    <div className="batch" role="group" aria-label="Lote">
      <button onClick={count === total ? selection.clear : selection.selectAll}>
        {count === total ? 'Quitar selección' : 'Seleccionar todas'}
      </button>
      <button disabled={!canEdit} onClick={props.onCopy} title="Copia preajuste, ajustes, filtro y viñeta, sin recorte ni giro">
        Copiar ajustes
      </button>
      <label title="Se tiene en cuenta al copiar y al aplicar a todas">
        <input type="checkbox" checked={props.withMirror} onChange={(e) => props.onWithMirror(e.target.checked)} />
        Incluir espejo
      </label>
      <button
        disabled={!canEdit || !hasCopy}
        onClick={props.onPaste}
        title={count ? 'Pega en las fotos marcadas' : 'Pega en la foto actual'}
      >
        {count ? `Pegar en ${count}` : 'Pegar ajustes'}
      </button>
      <button
        disabled={!canEdit || total < 2}
        onClick={props.onApplyAll}
        title="Pone en todas las fotos el preajuste, los ajustes y el filtro de la actual"
      >
        Aplicar a todas
      </button>
      <button disabled={!canEdit || busy || !count} onClick={props.onExport}>
        {count ? `Exportar ${count}` : 'Exportar marcadas'}
      </button>
    </div>
  );
}
