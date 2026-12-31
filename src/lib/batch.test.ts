import { describe, expect, it } from 'vitest';
import { runSequential } from './batch';

describe('runSequential', () => {
  it('no empieza uno hasta terminar el anterior', async () => {
    const log: string[] = [];
    await runSequential(
      [20, 0],
      async (ms) => {
        log.push(`empieza ${ms}`);
        await new Promise((resolve) => setTimeout(resolve, ms));
        log.push(`termina ${ms}`);
      },
      (done) => log.push(`progreso ${done}`),
    );
    expect(log).toEqual(['progreso 0', 'empieza 20', 'termina 20', 'progreso 1', 'empieza 0', 'termina 0', 'progreso 2']);
  });
  it('sigue tras un fallo y lo informa', async () => {
    const done: number[] = [];
    const failures = await runSequential(
      [1, 2, 3],
      async (n) => {
        if (n === 2) throw new Error('roto');
        done.push(n);
      },
      () => {},
    );
    expect(done).toEqual([1, 3]);
    expect(failures.map((f) => [f.item, f.error.message])).toEqual([[2, 'roto']]);
  });
});
