import { useState } from 'react';
import { fitRatio, fromView, fullRect, Rect, rotatedSize, toCrop, toView } from '../lib/crop';
import { Edit, EditChange } from '../lib/edit';

interface Draft {
  image: ImageBitmap;
  /** Marco sobre la foto girada. No se guarda hasta aplicar. */
  rect: Rect;
  ratio: number | null;
}

/** Modo de recorte de la foto actual. Cambiar de foto lo cancela. */
export function useCrop(image: ImageBitmap | null, edit: Edit, update: (change: EditChange) => void) {
  const [stored, setDraft] = useState<Draft | null>(null);
  const draft = stored && stored.image === image ? stored : null;
  const bounds = image ? rotatedSize(image, edit.rotation) : { width: 1, height: 1 };

  return {
    active: draft !== null,
    bounds,
    rect: draft?.rect ?? fullRect(bounds),
    ratio: draft?.ratio ?? null,
    start: () => {
      if (image) setDraft({ image, ratio: null, rect: toView(edit.crop ?? fullRect(image), image, edit.rotation) });
    },
    setRect: (rect: Rect) => draft && setDraft({ ...draft, rect }),
    setRatio: (ratio: number | null) =>
      draft && setDraft({ ...draft, ratio, rect: ratio === null ? draft.rect : fitRatio(draft.rect, ratio, bounds) }),
    selectAll: () => {
      if (!draft) return;
      const all = fullRect(bounds);
      setDraft({ ...draft, rect: draft.ratio === null ? all : fitRatio(all, draft.ratio, bounds) });
    },
    apply: () => {
      if (!draft) return;
      update({ crop: toCrop(fromView(draft.rect, draft.image, edit.rotation), draft.image) });
      setDraft(null);
    },
    cancel: () => setDraft(null),
  };
}

export type Crop = ReturnType<typeof useCrop>;
