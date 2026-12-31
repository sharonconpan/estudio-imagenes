import { useMemo } from 'react';
import { Edit, INITIAL } from '../lib/edit';
import { render } from '../lib/render';

const SIDE = 96;

/** La foto en pequeño, sobre la que se calculan las miniaturas. Solo cambia con el encuadre. */
export function useLookBase(image: ImageBitmap | null, { rotation, flipX, flipY, crop }: Edit): ImageData | null {
  return useMemo(() => {
    if (!image) return null;
    const canvas = document.createElement('canvas');
    render(canvas, image, { ...INITIAL, rotation, flipX, flipY, crop }, SIDE);
    return canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height);
  }, [image, rotation, flipX, flipY, crop]);
}
