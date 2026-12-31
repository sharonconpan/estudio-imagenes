export interface Failure<T> {
  item: T;
  error: Error;
}

/** Procesa los elementos de uno en uno. Un fallo no detiene a los demás. */
export async function runSequential<T>(
  items: T[],
  task: (item: T) => Promise<unknown>,
  onProgress: (done: number) => void,
): Promise<Failure<T>[]> {
  const failures: Failure<T>[] = [];
  for (const [index, item] of items.entries()) {
    onProgress(index);
    try {
      await task(item);
    } catch (error) {
      failures.push({ item, error: error as Error });
    }
  }
  onProgress(items.length);
  return failures;
}

export const photoCount = (n: number) => (n === 1 ? '1 foto' : `${n} fotos`);
