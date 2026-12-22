import { describe, expect, it } from 'vitest';
import { newMatrixTask, type MatrixTask } from './matrixTask';
import { nextSeeded, parseSeed, seeded, seedText, type Seeded } from './seed';

describe('seed', () => {
  it('gives the same numbers for the same seed, in [0, 1)', () => {
    const [a, b] = [seeded(42), seeded(42)];
    const numbers = Array.from({ length: 1000 }, () => a());
    expect(numbers).toEqual(Array.from({ length: 1000 }, () => b()));
    expect(Math.min(...numbers)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...numbers)).toBeLessThan(1);
    expect(new Set(numbers).size).toBe(1000);
  });

  it('writes a seed as a short word and reads it back', () => {
    for (const seed of [0, 1, 35, 36, 123456789, 2 ** 32 - 1]) expect(parseSeed(seedText(seed))).toBe(seed);
    expect(seedText(2 ** 32 - 1)).toHaveLength(7);
    for (const text of ['', 'ABC', 'a-b', '12345678', 'zzzzzzz', ' 1']) expect(parseSeed(text), text).toBeNull();
  });

  it('makes the same task again from its seed, and another kind each time', () => {
    let previous: MatrixTask | null = null;
    for (let i = 0; i < 200; i++) {
      const made: Seeded<MatrixTask> = nextSeeded((random) => newMatrixTask(random), previous, Math.random);
      const { seed, task } = made;
      expect(newMatrixTask(seeded(seed))).toEqual(task);
      expect(task.question).not.toBe(previous?.question);
      previous = task;
    }
  });
});
