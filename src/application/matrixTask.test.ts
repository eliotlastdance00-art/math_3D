import { describe, expect, it } from 'vitest';
import { column, determinant, type Matrix3 } from '../domain/matrix';
import { checkGuess, newMatrixTask, QUESTIONS, type MatrixTask } from './matrixTask';

/** Small seeded generator, so a failure can be repeated. */
function random(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let x = Math.imul(state ^ (state >>> 15), 1 | state);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

const many = (count: number, question?: MatrixTask['question']) => {
  const next = random(4);
  return Array.from({ length: count }, () => newMatrixTask(next, question));
};
const entries = (m: Matrix3) => m.flat();

describe('newMatrixTask', () => {
  it('uses whole numbers from −3 to 3 and never the identity', () => {
    for (const task of many(400)) {
      for (const value of entries(task.matrix)) {
        expect(Number.isInteger(value)).toBe(true);
        expect(Math.abs(value)).toBeLessThanOrEqual(3);
      }
      expect(entries(task.matrix)).not.toEqual([1, 0, 0, 0, 1, 0, 0, 0, 1]);
    }
  });

  it('asks every kind of question', () => {
    const asked = new Set(many(200).map((task) => task.question));
    expect([...asked].sort()).toEqual([...QUESTIONS].sort());
  });

  it('gives det 0, 1, −1 and the rest about equally often in volume questions', () => {
    const counts = { zero: 0, one: 0, minusOne: 0, other: 0 };
    for (const { matrix } of many(800, 'volume')) {
      const det = determinant(matrix);
      if (det === 0) counts.zero++;
      else if (det === 1) counts.one++;
      else if (det === -1) counts.minusOne++;
      else counts.other++;
    }
    for (const count of Object.values(counts)) expect(count).toBeGreaterThan(140);
  });

  it('makes yes and no about equally likely', () => {
    for (const question of ['flat', 'mirror'] as const) {
      const yes = many(400, question).filter((task) => task.correct === 0).length;
      expect(yes).toBeGreaterThan(160);
      expect(yes).toBeLessThan(240);
    }
  });

  it('has exactly one right option, and it is right', () => {
    for (const task of many(600)) {
      const det = determinant(task.matrix);
      const right = task.options[task.correct];
      const keys = task.options.map((option) => JSON.stringify(option));
      expect(new Set(keys).size).toBe(task.options.length);
      switch (task.question) {
        case 'volume':
          expect(task.options).toHaveLength(4);
          expect(right).toEqual({ kind: 'number', value: Math.abs(det) });
          break;
        case 'flat':
          expect(right).toEqual({ kind: 'yes-no', value: det === 0 });
          break;
        case 'mirror':
          expect(det).not.toBe(0);
          expect(right).toEqual({ kind: 'yes-no', value: det < 0 });
          break;
        case 'arrow':
          expect(task.options).toHaveLength(4);
          expect(right).toEqual({ kind: 'vector', value: column(task.matrix, task.basis) });
          // The row in place of the column is the mistake this question is for.
          expect(keys).toContain(JSON.stringify({ kind: 'vector', value: task.matrix[task.basis] }));
          break;
      }
    }
  });

  it('lists the volume options from small to large', () => {
    for (const task of many(200, 'volume')) {
      const values = task.options.map((option) => (option.kind === 'number' ? option.value : NaN));
      expect(values).toEqual([...values].sort((a, b) => a - b));
    }
  });
});

describe('checkGuess', () => {
  it('says whether the chosen option is the right one', () => {
    const [task] = many(1);
    if (!task) throw new Error('no task');
    expect(checkGuess(task, task.correct)).toBe(true);
    expect(checkGuess(task, (task.correct + 1) % task.options.length)).toBe(false);
  });
});
