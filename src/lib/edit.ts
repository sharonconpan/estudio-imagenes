import { Adjustments, NEUTRAL } from './adjust';
import type { Rect } from './crop';

/** Todo lo que se puede modificar en una foto. */
export interface Edit extends Adjustments {
  rotation: number;
  /** En píxeles de la foto sin girar; null es la foto entera. */
  crop: Rect | null;
}

export const INITIAL: Edit = { ...NEUTRAL, rotation: 0, crop: null };

export type EditChange = Partial<Edit> | ((edit: Edit) => Partial<Edit>);

export const rotate = (edit: Edit, degrees: number): Partial<Edit> => ({
  rotation: (edit.rotation + degrees + 360) % 360,
});
