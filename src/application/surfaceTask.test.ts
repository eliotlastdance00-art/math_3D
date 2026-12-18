import { describe, expect, it } from 'vitest';
import { parseFormula } from '../domain/formula';
import { partialX, partialY } from '../domain/surface';
import {
  checkSurfaceGuess,
  formulaText,
  newSurfaceTask,
  shapeOf,
  SHAPES,
  SIGNS,
  SURFACE_QUESTIONS,
  type SurfaceQuestion,
  type SurfaceTask,
} from './surfaceTask';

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

const many = (count: number, question?: SurfaceQuestion): SurfaceTask[] => {
  const next = random(7);
  return Array.from({ length: count }, () => newSurfaceTask(next, question));
};

/** The function as the page reads it: from the typed text, not from the coefficients. */
const read = (task: SurfaceTask) => {
  const parsed = parseFormula(task.formula);
  if (!parsed.ok) throw new Error(`cannot read ${task.formula}`);
  return parsed.f;
};

describe('formulaText', () => {
  it('leaves out the coefficient 1 and zero terms', () => {
    expect(formulaText({ a: 1, b: -2, c: 1, d: 0, e: -1 })).toBe('x^2 - 2y^2 + xy - y');
    expect(formulaText({ a: -1, b: 0, c: 0, d: 3, e: 0 })).toBe('-x^2 + 3x');
    expect(formulaText({ a: 0, b: 0, c: 0, d: 0, e: 0 })).toBe('0');
  });
});

describe('shapeOf', () => {
  it('names the level curves of the textbook families', () => {
    expect(shapeOf({ a: 1, b: 1, c: 0, d: 0, e: 0 })).toBe('circles');
    expect(shapeOf({ a: 1, b: 4, c: 0, d: 0, e: 0 })).toBe('ellipses');
    expect(shapeOf({ a: 1, b: -1, c: 0, d: 0, e: 0 })).toBe('hyperbolas');
    expect(shapeOf({ a: 0, b: 0, c: 1, d: 0, e: 0 })).toBe('hyperbolas');
    expect(shapeOf({ a: 0, b: 0, c: 0, d: 1, e: 2 })).toBe('lines');
    expect(shapeOf({ a: 1, b: 0, c: 0, d: 0, e: 1 })).toBeNull();
  });
});

describe('newSurfaceTask', () => {
  it('asks every kind of question', () => {
    const asked = new Set(many(200).map((task) => task.question));
    expect([...asked].sort()).toEqual([...SURFACE_QUESTIONS].sort());
  });

  it('writes formulas the formula field can read', () => {
    for (const task of many(400)) expect(parseFormula(task.formula).ok).toBe(true);
  });

  it('gives every shape of level curve, and the right one', () => {
    const seen = new Set<string>();
    for (const task of many(300, 'level')) {
      const option = task.options[task.correct];
      expect(option?.kind).toBe('shape');
      expect(option?.value).toBe(shapeOf(task.quadratic));
      seen.add(String(option?.value));
      expect(task.options.map((o) => o.value)).toEqual([...SHAPES]);
    }
    expect(seen.size).toBe(SHAPES.length);
  });

  it('gives the right sign of f′x and f′y, each sign about equally often', () => {
    for (const question of ['signX', 'signY'] as const) {
      const counts = { positive: 0, negative: 0, zero: 0 };
      for (const task of many(600, question)) {
        const f = read(task);
        const { x0, y0 } = task.point;
        const slope = question === 'signX' ? partialX(f, x0, y0) : partialY(f, x0, y0);
        const sign = Math.abs(slope) < 1e-6 ? 'zero' : slope > 0 ? 'positive' : 'negative';
        expect(task.options[task.correct]?.value).toBe(sign);
        expect(task.options.map((o) => o.value)).toEqual([...SIGNS]);
        counts[sign]++;
      }
      for (const count of Object.values(counts)) expect(count).toBeGreaterThan(150);
    }
  });

  it('gives the value of f′x among four different numbers, sorted', () => {
    for (const task of many(400, 'slopeX')) {
      const f = read(task);
      const values = task.options.map((o) => Number(o.value));
      expect(values).toHaveLength(4);
      expect(new Set(values).size).toBe(4);
      expect(values).toEqual([...values].sort((p, q) => p - q));
      const right = values[task.correct] as number;
      expect(right).toBeCloseTo(partialX(f, task.point.x0, task.point.y0), 5);
    }
  });

  it('puts A on the drawn part of the surface', () => {
    for (const task of many(400)) {
      if (task.question === 'level') continue;
      expect(Math.abs(read(task)(task.point.x0, task.point.y0))).toBeLessThanOrEqual(3.5);
    }
  });
});

describe('checkSurfaceGuess', () => {
  it('is right only for the correct option', () => {
    const [task] = many(1);
    if (!task) throw new Error('no task');
    task.options.forEach((_, i) => expect(checkSurfaceGuess(task, i)).toBe(i === task.correct));
  });
});
