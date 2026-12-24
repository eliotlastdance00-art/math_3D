import { describe, expect, it } from 'vitest';
import { planeRange, sectionOf } from '../domain/roundSolids';
import { ROUND_QUESTIONS, curveOf, newRoundTask, type RoundChoice, type RoundTask } from './roundTask';
import { seeded } from './seed';

const SEEDS = 2000;
const tasks: RoundTask[] = Array.from({ length: SEEDS }, (_, i) => newRoundTask(seeded(i)));
const DEGREE = Math.PI / 180;

/** The answer worked out here again, from the solid and the plane alone. */
function expected(task: RoundTask): RoundChoice {
  const { solid, plane } = task;
  switch (task.question) {
    case 'coneCurve': {
      if (solid.kind !== 'cone') throw new Error('not a cone');
      const gamma = Math.atan2(solid.h, solid.r) / DEGREE;
      const value = plane.tilt === 0 ? 'circle' : Math.abs(plane.tilt - gamma) < 1e-9 ? 'parabola' : plane.tilt < gamma ? 'ellipse' : 'hyperbola';
      return { kind: 'curve', value };
    }
    case 'sphereRadius': {
      if (solid.kind !== 'sphere') throw new Error('not a sphere');
      return { kind: 'length', value: Math.sqrt(solid.R ** 2 - (plane.at - solid.R) ** 2) };
    }
    case 'sectionArea': {
      if (solid.kind === 'sphere') return { kind: 'area', value: solid.R ** 2 - (plane.at - solid.R) ** 2, withPi: true };
      if (solid.kind !== 'cylinder') throw new Error('not a cylinder');
      return { kind: 'area', value: solid.r ** 2 / Math.cos(plane.tilt * DEGREE), withPi: true };
    }
    case 'cylinderShape': {
      if (solid.kind !== 'cylinder') throw new Error('not a cylinder');
      if (plane.tilt === 0) return { kind: 'shape', value: 'circle' };
      if (plane.tilt === 90) return { kind: 'shape', value: 'rectangle' };
      const reach = solid.r * Math.tan(plane.tilt * DEGREE);
      const fits = plane.at - reach >= 0 && plane.at + reach <= solid.h;
      return { kind: 'shape', value: fits ? 'ellipse' : 'ellipsePart' };
    }
  }
}

const same = (a: RoundChoice, b: RoundChoice) =>
  a.kind === b.kind && (a.kind === 'area' && b.kind === 'area' ? Math.abs(a.value - b.value) < 1e-9 && a.withPi === b.withPi : 'value' in b && a.value === b.value) ||
  (a.kind === 'length' && b.kind === 'length' && Math.abs(a.value - b.value) < 1e-9);

describe('round tasks', () => {
  it(`the answer of each of ${SEEDS} tasks agrees with the one worked out here`, () => {
    for (const [i, task] of tasks.entries()) {
      const answer = task.options[task.correct];
      expect(answer, `seed ${i}`).toBeDefined();
      expect(same(answer as RoundChoice, expected(task)), `seed ${i}: ${JSON.stringify(task)}`).toBe(true);
    }
  });

  it('the free mode names the same curve and shape as the task', () => {
    for (const { question, solid, plane, options, correct } of tasks) {
      const answer = options[correct];
      const kind = sectionOf(solid, plane).kind;
      if (question === 'coneCurve') expect(curveOf(kind)).toBe(answer?.kind === 'curve' ? answer.value : null);
      if (question === 'cylinderShape') expect(kind).toBe(answer?.kind === 'shape' ? answer.value : null);
    }
  });

  it('lengths and areas come out whole', () => {
    for (const task of tasks) {
      const answer = task.options[task.correct];
      if (answer?.kind === 'length' || answer?.kind === 'area') expect(Number.isInteger(answer.value)).toBe(true);
    }
  });

  it('every task really cuts its solid, within the sizes and the plane’s range', () => {
    for (const [i, { solid, plane, options, correct }] of tasks.entries()) {
      expect(sectionOf(solid, plane).area, `seed ${i}`).toBeGreaterThan(0);
      const sizes = solid.kind === 'sphere' ? [solid.R] : [solid.r, solid.h];
      for (const size of sizes) expect(Number.isInteger(size) && size >= 2 && size <= 20, `seed ${i}`).toBe(true);
      const { min, max } = planeRange(solid, plane.tilt);
      expect(plane.at).toBeGreaterThanOrEqual(min);
      expect(plane.at).toBeLessThanOrEqual(max);
      expect(Number.isInteger(plane.at * 2)).toBe(true);
      expect(options).toHaveLength(4);
      expect(new Set(options.map((option) => JSON.stringify(option))).size, `seed ${i}`).toBe(4);
      expect(correct).toBeGreaterThanOrEqual(0);
      expect(correct).toBeLessThan(4);
    }
  });

  it('a cone’s curve is never too close to call: θ is 0, γ itself, or at least 5° from γ', () => {
    for (const { question, solid, plane } of tasks) {
      if (question !== 'coneCurve' || solid.kind !== 'cone') continue;
      const gamma = Math.atan2(solid.h, solid.r) / DEGREE;
      const gap = Math.abs(plane.tilt - gamma);
      expect(plane.tilt === 0 || gap < 1e-9 || gap >= 5).toBe(true);
    }
  });

  it('each kind comes up often, and each curve and shape is asked for', () => {
    for (const question of ROUND_QUESTIONS) expect(tasks.filter((task) => task.question === question).length).toBeGreaterThanOrEqual(300);
    const answers = new Set(tasks.map(({ options, correct }) => JSON.stringify(options[correct])));
    for (const value of ['circle', 'ellipse', 'parabola', 'hyperbola']) expect(answers).toContain(JSON.stringify({ kind: 'curve', value }));
    for (const value of ['circle', 'ellipse', 'ellipsePart', 'rectangle']) expect(answers).toContain(JSON.stringify({ kind: 'shape', value }));
  });

  it('the same seed gives the same task', () => {
    expect(newRoundTask(seeded(42))).toEqual(newRoundTask(seeded(42)));
  });
});
