import { Adjustments, NEUTRAL } from './adjust';
import type { Rect } from './crop';
import type { FilterId } from './filters';

/** Todo lo que se puede modificar en una foto. */
export interface Edit extends Adjustments {
  rotation: number;
  /** Espejo de la foto antes de girarla. Para voltear lo que se ve, usar flip. */
  flipX: boolean;
  flipY: boolean;
  filter: FilterId | null;
  /** Fuerza del filtro, de 0 a 100. */
  intensity: number;
  /** De 0 a 100. */
  vignette: number;
  /** En píxeles de la foto sin girar; null es la foto entera. */
  crop: Rect | null;
}

export const INITIAL: Edit = {
  ...NEUTRAL,
  rotation: 0,
  flipX: false,
  flipY: false,
  filter: null,
  intensity: 100,
  vignette: 0,
  crop: null,
};

export type EditChange = Partial<Edit> | ((edit: Edit) => Partial<Edit>);

export const rotate = (edit: Edit, degrees: number): Partial<Edit> => ({
  rotation: (edit.rotation + degrees + 360) % 360,
});

/** En un cuarto de vuelta, la horizontal de la pantalla es la vertical de la foto. */
const sideways = (rotation: number) => rotation % 180 !== 0;

/** Voltea la foto tal como se ve en pantalla. */
export const flip = (edit: Edit, axis: 'horizontal' | 'vertical'): Partial<Edit> =>
  (axis === 'horizontal') !== sideways(edit.rotation) ? { flipX: !edit.flipX } : { flipY: !edit.flipY };

/** Espejo tal como se ve en pantalla. */
export interface Mirror {
  horizontal: boolean;
  vertical: boolean;
}

/** Lo que se copia de una foto a otra: preajuste, ajustes, filtro, viñeta y, si se pide, el espejo. */
export type Look = Pick<Edit, keyof Adjustments | 'filter' | 'intensity' | 'vignette'> & { mirror?: Mirror };

export function pickLook(edit: Edit, withMirror = false): Look {
  const { exposure, contrast, saturation, temperature, filter, intensity, vignette } = edit;
  const look: Look = { exposure, contrast, saturation, temperature, filter, intensity, vignette };
  if (withMirror) {
    const [horizontal, vertical] = sideways(edit.rotation) ? [edit.flipY, edit.flipX] : [edit.flipX, edit.flipY];
    look.mirror = { horizontal, vertical };
  }
  return look;
}

/** Cambio que pone un aspecto copiado sobre una foto, respetando su giro. */
export const applyLook =
  ({ mirror, ...colors }: Look) =>
  (edit: Edit): Partial<Edit> => {
    if (!mirror) return colors;
    const [flipX, flipY] = sideways(edit.rotation)
      ? [mirror.vertical, mirror.horizontal]
      : [mirror.horizontal, mirror.vertical];
    return { ...colors, flipX, flipY };
  };
