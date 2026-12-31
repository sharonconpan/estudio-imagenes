import { Adjustments, NEUTRAL } from './adjust';

/** Todo lo que se puede modificar en una foto. */
export interface Edit extends Adjustments {
  rotation: number;
}

export const INITIAL: Edit = { ...NEUTRAL, rotation: 0 };

export type EditChange = Partial<Edit> | ((edit: Edit) => Partial<Edit>);

export const rotate = (edit: Edit, degrees: number): Partial<Edit> => ({
  rotation: (edit.rotation + degrees + 360) % 360,
});
