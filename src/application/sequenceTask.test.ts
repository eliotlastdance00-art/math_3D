import { describe, expect, it } from 'vitest';
import { parseFormula } from '../domain/formula';
import { monotony, neighbourhood, terms } from '../domain/sequence';
import {
  checkSequenceGuess,
  fraction,
  newSequenceTask,
  polynomial,
  SEQUENCE_QUESTIONS,
  type SequenceQuestion,
  type SequenceTask,
} from './sequenceTask';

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

const many = (count: number, question?: SequenceQuestion): SequenceTask[] => {
  const next = random(11);
  return Array.from({ length: count }, () => newSequenceTask(next, question));
};

const read = (text: string, letters: string[]) => {
  const parsed = parseFormula(text, letters);
  if (!parsed.ok) throw new Error(`cannot read ${text}`);
  return parsed.f;
};
/** The sequence as the page reads it: from the typed text. */
const sequence = (task: SequenceTask) => read(task.formula, ['n']);
const number = (text: string) => read(text, [])(0, 0);
const answer = (task: SequenceTask) => task.options[task.correct]?.value ?? '';

describe('polynomial and fraction', () => {
  it('are written as on the board', () => {
    expect(polynomial([1, -6, 0])).toBe('n^2 - 6n');
    expect(polynomial([-1, 1])).toBe('-n + 1');
    expect(polynomial([0])).toBe('0');
    expect(fraction(10, 12)).toBe('5/6');
    expect(fraction(-4, 2)).toBe('-2');
    expect(fraction(3, -6)).toBe('-1/2');
    expect(fraction(0, 5)).toBe('0');
  });
});

describe('newSequenceTask', () => {
  it('asks every kind of question', () => {
    expect(new Set(many(200).map((task) => task.question)).size).toBe(SEQUENCE_QUESTIONS.length);
  });

  it('gives sequences defined for every n, that are not one number over and over', () => {
    for (const task of many(1000)) {
      const values = terms(sequence(task), 100);
      expect(values.every(Number.isFinite), task.formula).toBe(true);
      expect(monotony(values), task.formula).not.toBe('constant');
    }
  });

  it('calls convergent what comes to its limit, and divergent what does not, about equally often', () => {
    const tasks = many(600, 'converges');
    for (const task of tasks) {
      const f = sequence(task);
      const far = [100000, 100001].map((n) => f(n, 0));
      if (answer(task) === 'converges') for (const x of far) expect(x, task.formula).toBeCloseTo(number(task.limit ?? ''), 3);
      else {
        expect(task.limit).toBeNull();
        const isUnbounded = far.every((x) => !Number.isFinite(x) || Math.abs(x) > 1000);
        expect(isUnbounded || Math.abs((far[0] as number) - (far[1] as number)) > 1, task.formula).toBe(true);
      }
    }
    const convergent = tasks.filter((task) => answer(task) === 'converges').length;
    expect(Math.abs(convergent - 300)).toBeLessThan(60);
  });

  it('knows the limit of every sequence, whatever is asked', () => {
    for (const task of many(1000)) {
      const [p, q] = [sequence(task)(1e7, 0), sequence(task)(1e7 + 1, 0)];
      if (task.limit !== null) expect(p, task.formula).toBeCloseTo(number(task.limit), 4);
      else expect(!Number.isFinite(p) || Math.abs(p) > 1000 || Math.abs(p - q) > 1, task.formula).toBe(true);
    }
  });

  it('gives the limit among four different numbers in order', () => {
    for (const task of many(600, 'limit')) {
      expect(sequence(task)(1e7, 0), task.formula).toBeCloseTo(number(answer(task)), 4);
      expect(task.limit).toBe(answer(task));
      const values = task.options.map(({ value }) => number(value));
      expect(new Set(values).size, task.formula).toBe(4);
      expect(values).toEqual([...values].sort((p, q) => p - q));
    }
  });

  it('gives the least n₀: the term n₀ itself is still outside', () => {
    for (const task of many(400, 'n0')) {
      const near = neighbourhood(terms(sequence(task), 1000), number(task.limit ?? ''), task.epsilon ?? 0);
      expect(String(near.n0), task.formula).toBe(answer(task));
      // The picture goes up to 200 terms.
      expect(near.n0).toBeLessThan(160);
      expect(new Set(task.options.map(({ value }) => value)).size).toBe(4);
    }
  });

  it('says rightly whether it increases, decreases or neither, each about equally often', () => {
    const counts: Record<string, number> = {};
    for (const task of many(600, 'monotony')) {
      expect(monotony(terms(sequence(task), 1000)), task.formula).toBe(answer(task));
      counts[answer(task)] = (counts[answer(task)] ?? 0) + 1;
    }
    for (const count of Object.values(counts)) expect(count).toBeGreaterThan(150);
    expect(Object.keys(counts)).toHaveLength(3);
  });

  it('gives the true difference xₙ₊₁ − xₙ, and where it turns', () => {
    for (const task of many(400, 'monotony')) {
      if (task.reason.kind !== 'difference' && task.reason.kind !== 'turns') continue;
      const f = sequence(task);
      const difference = read(task.reason.difference, ['n']);
      for (const n of [1, 2, 7]) expect(difference(n, 0), task.formula).toBeCloseTo(f(n + 1, 0) - f(n, 0), 9);
      if (task.reason.kind === 'turns') {
        expect(difference(task.reason.until, 0)).toBeLessThan(0);
        expect(difference(task.reason.until + 1, 0)).toBeGreaterThan(0);
      }
    }
  });
});

describe('checkSequenceGuess', () => {
  it('is right only for the correct option', () => {
    for (const task of many(20)) task.options.forEach((_, i) => expect(checkSequenceGuess(task, i)).toBe(i === task.correct));
  });
});
