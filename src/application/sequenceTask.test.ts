import { describe, expect, it } from 'vitest';
import { parseFormula } from '../domain/formula';
import { monotony, neighbourhood, terms } from '../domain/sequence';
import {
  checkSequenceGuess,
  fraction,
  fractionText,
  newSequenceTask,
  polynomialText,
  SEQUENCE_QUESTIONS,
  TRENDS,
  valueOf,
  VERDICTS,
  type SequenceChoice,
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

/** The terms as the page computes them: from the typed text, not from the task's numbers. */
const termsOf = (task: SequenceTask) => {
  const parsed = parseFormula(task.formula, ['n']);
  if (!parsed.ok) throw new Error(`cannot read ${task.formula}`);
  return terms(parsed.f, 1000);
};

const answer = (task: SequenceTask): SequenceChoice => {
  const choice = task.options[task.correct];
  if (!choice) throw new Error('no right answer');
  return choice;
};

const key = (choice: SequenceChoice) => (choice.kind === 'fraction' ? fractionText(choice.value) : String(choice.value));

describe('fraction', () => {
  it('keeps p/q in lowest terms with q > 0', () => {
    expect(fraction(10, -4)).toEqual({ p: -5, q: 2 });
    expect(fraction(0, 7)).toEqual({ p: 0, q: 1 });
    expect(fractionText(fraction(5, 6))).toBe('5/6');
    expect(fractionText(fraction(6, 3))).toBe('2');
  });
});

describe('polynomialText', () => {
  it('writes the book example as it is typed', () => {
    expect(polynomialText([5, -2, 3])).toBe('5n^2 - 2n + 3');
    expect(polynomialText([-1, 0, 1])).toBe('-n^2 + 1');
    expect(polynomialText([1, 0])).toBe('n');
  });
});

describe('newSequenceTask', () => {
  it('asks every kind of question, each with a formula the page can read', () => {
    const tasks = many(300);
    expect(new Set(tasks.map((task) => task.question))).toEqual(new Set(SEQUENCE_QUESTIONS));
    for (const task of tasks) expect(parseFormula(task.formula, ['n']).ok, task.formula).toBe(true);
  });

  it('offers different answers, one of them right', () => {
    for (const task of many(400)) {
      const keys = task.options.map(key);
      expect(new Set(keys).size, `${task.formula}: ${keys.join(', ')}`).toBe(keys.length);
      expect(task.options.length).toBeGreaterThanOrEqual(2);
      expect(checkSequenceGuess(task, task.correct)).toBe(true);
      expect(task.options.filter((_, i) => checkSequenceGuess(task, i))).toHaveLength(1);
    }
  });

  it('converging ones settle near their limit, diverging ones near no term', () => {
    const tasks = many(200, 'converges');
    expect(new Set(tasks.map((task) => key(answer(task))))).toEqual(new Set(VERDICTS));
    for (const task of tasks) {
      const values = termsOf(task);
      const verdict = answer(task);
      if (verdict.kind !== 'verdict') throw new Error('not a verdict');
      if (verdict.value === 'converging') {
        expect(task.limit, task.formula).not.toBeNull();
        expect(neighbourhood(values, valueOf(task.limit!), task.epsilon).isSettled, task.formula).toBe(true);
      } else {
        expect(task.limit).toBeNull();
        // Not even the last term checked has all the later half near it.
        const last = values[values.length - 1] ?? NaN;
        const middle = values[values.length / 2] ?? NaN;
        const around = Number.isFinite(last) ? last : middle;
        expect(neighbourhood(values, around, 0.1).isSettled, task.formula).toBe(false);
      }
    }
  });

  it('the right limit is the one the terms settle near', () => {
    for (const task of many(200, 'limit')) {
      const right = answer(task);
      if (right.kind !== 'fraction') throw new Error('not a fraction');
      const near = neighbourhood(termsOf(task), valueOf(right.value), task.epsilon);
      expect(near.isSettled, task.formula).toBe(true);
      // n₀ is in the picture, which shows up to 200 terms.
      expect(near.n0, task.formula).toBeLessThanOrEqual(160);
    }
  });

  it('n₀ is the least one, as the page finds it from the terms', () => {
    const tasks = many(200, 'n0');
    expect(new Set(tasks.map((task) => task.epsilon))).toEqual(new Set([0.1, 0.01]));
    for (const task of tasks) {
      const right = answer(task);
      const near = neighbourhood(termsOf(task), valueOf(task.limit!), task.epsilon);
      expect(near.isSettled).toBe(true);
      expect(right).toEqual({ kind: 'whole', value: near.n0 });
      // n₀ is in the picture, which shows up to 200 terms.
      expect(near.n0).toBeLessThanOrEqual(160);
    }
  });

  it('gives the book example 1 + 1/n with ε = 0,1 the answer 10', () => {
    const near = neighbourhood(terms((n) => 1 + 1 / n, 1000), 1, 0.1);
    expect(near.n0).toBe(10);
  });

  it('the monotony asked is the one the terms show', () => {
    const tasks = many(200, 'monotony');
    expect(new Set(tasks.map((task) => key(answer(task))))).toEqual(new Set(TRENDS));
    const shown = { increasing: 'increasing', nonDecreasing: 'increasing', decreasing: 'decreasing', nonIncreasing: 'decreasing', constant: 'none', none: 'none' } as const;
    for (const task of tasks) {
      expect(answer(task)).toEqual({ kind: 'trend', value: shown[monotony(termsOf(task))] });
    }
  });
});
