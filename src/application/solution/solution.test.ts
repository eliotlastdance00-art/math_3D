import { describe, expect, it } from 'vitest';
import { cut } from '../../domain/section';
import { buildSolid } from '../../domain/solids';
import { newChanceTask, FIRST_TASK } from '../chanceTask';
import { newMatrixTask, type MatrixTask } from '../matrixTask';
import { newRoundTask, type RoundTask } from '../roundTask';
import { seeded as seededTask } from '../seed';
import { newSequenceTask } from '../sequenceTask';
import { DEFAULT_SPECS, KINDS } from '../solids';
import { newSurfaceTask, type SurfaceTask } from '../surfaceTask';
import { newTask } from '../task';
import { chanceSolution } from './chanceSolution';
import { matrixSolution } from './matrixSolution';
import { roundSolution } from './roundSolution';
import { sectionSolution } from './sectionSolution';
import { sequenceSolution } from './sequenceSolution';
import { num, type Step } from './step';
import { surfaceSolution } from './surfaceSolution';

function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 48271) % 2147483647;
    return s / 2147483647;
  };
}
const last = (steps: readonly Step[]) => steps.at(-1)?.math.at(-1) ?? '';
const lineOf = (steps: readonly Step[], name: Step['name']) => steps.find((step) => step.name === name)?.math.join('\n') ?? '';
const ROUNDS = 400;

describe('Matrisa', () => {
  it('expands det A along the first row, negative numbers in brackets', () => {
    const task: MatrixTask = { question: 'volume', matrix: [[-3, -1, 3], [0, 1, -1], [2, -1, 3]], basis: 0, options: [], correct: 0 };
    expect(matrixSolution(task).slice(1).map(({ math }) => math[0])).toEqual([
      'det A = −3·(1·3 − (−1)·(−1)) − (−1)·(0·3 − (−1)·2) + 3·(0·(−1) − 1·2)',
      'det A = −3·2 − (−1)·2 + 3·(−2)',
      'det A = −6 + 2 + (−6) = −10',
      '|det A| = |−10| = 10',
    ]);
  });

  it('ends with the answer of the task', () => {
    const random = seeded(1);
    for (let i = 0; i < ROUNDS; i++) {
      const task = newMatrixTask(random);
      const answer = task.options[task.correct]!;
      const end = last(matrixSolution(task));
      if (answer.kind === 'number') expect(end).toMatch(new RegExp(`= ${answer.value}$`));
      if (answer.kind === 'vector') expect(end).toContain(`(${answer.value.map(num).join('; ')})`);
    }
  });
});

describe('Funksiýa', () => {
  it('differentiates term by term and puts A in', () => {
    const task: SurfaceTask = { question: 'slopeX', quadratic: { a: -2, b: -1, c: 0, d: -1, e: -2 }, formula: '', point: { x0: 1, y0: -1 }, options: [], correct: 0 };
    expect(surfaceSolution(task).flatMap(({ math }) => math)).toEqual([
      '(−2x²)′ = −4x;  (−y²)′ = 0;  (−x)′ = −1;  (−2y)′ = 0',
      'f′x = −4x − 1',
      'f′x(1; −1) = −4·1 − 1 = −5',
    ]);
  });

  it('ends with the answer of the task', () => {
    const random = seeded(2);
    const shapes = { circles: 'circle', ellipses: 'ellipse', hyperbolas: 'hyperbola', lines: 'line' };
    for (let i = 0; i < ROUNDS; i++) {
      const task = newSurfaceTask(random);
      const answer = task.options[task.correct]!;
      const steps = surfaceSolution(task);
      if (answer.kind === 'number') expect(last(steps)).toMatch(new RegExp(`= ${num(answer.value)}$`));
      if (answer.kind === 'sign') expect(last(steps)).toMatch({ positive: />/, negative: /</, zero: /= 0$/ }[answer.value]);
      if (answer.kind === 'shape') expect(steps.at(-1)?.name).toBe(shapes[answer.value]);
    }
  });
});

describe('Yzygiderlik', () => {
  it('ends with the answer of the task', () => {
    const random = seeded(3);
    for (let i = 0; i < ROUNDS * 2; i++) {
      const task = newSequenceTask(random);
      const answer = task.options[task.correct]!;
      const steps = sequenceSolution(task);
      expect(steps.length, task.formula).toBeGreaterThan(1);
      if (task.question === 'limit' && answer.kind === 'number') expect(last(steps)).toMatch(new RegExp(`= ${answer.value.replace('-', '−')}$`));
      if (task.question === 'n0' && answer.kind === 'number') expect(lineOf(steps, 'solveInequality')).toMatch(new RegExp(`= ${answer.value}$`));
      if (answer.kind === 'direction' && answer.value !== 'none') expect(last(steps)).toContain(answer.value === 'increasing' ? '> 0' : '< 0');
    }
  });

  it('writes a fraction over a fraction with brackets', () => {
    const random = seeded(4);
    for (let i = 0; i < ROUNDS; i++) expect(lineOf(sequenceSolution(newSequenceTask(random, 'converges')), 'divideTop')).not.toMatch(/= \d+\/n²?\//);
  });
});

describe('Ähtimallyk', () => {
  it('lists the ways to get 9 and 10 on three dice', () => {
    expect(chanceSolution(FIRST_TASK).map(({ math }) => math)).toEqual([
      ['1 + 2 + 6 = 1 + 3 + 5 = 2 + 3 + 4 = 9:  3·6 = 18', '1 + 4 + 4 = 2 + 2 + 5 = 9:  2·3 = 6', '3 + 3 + 3 = 9:  1·1 = 1', 'm = 18 + 6 + 1 = 25'],
      ['1 + 3 + 6 = 1 + 4 + 5 = 2 + 3 + 5 = 10:  3·6 = 18', '2 + 2 + 6 = 2 + 4 + 4 = 3 + 3 + 4 = 10:  3·3 = 9', 'm = 18 + 9 = 27'],
      ['25 < 27'],
    ]);
  });

  it('ends with the answer of the task', () => {
    const random = seeded(5);
    for (let i = 0; i < ROUNDS; i++) {
      const task = newChanceTask(random);
      const answer = task.options[task.correct]!;
      const end = last(chanceSolution(task));
      if (answer.kind === 'fraction') expect(end).toMatch(new RegExp(`= ${answer.q === 1 ? answer.p : `${answer.p}/${answer.q}`}$`));
      if (task.question === 'count' && answer.kind === 'number') expect(end).toMatch(new RegExp(`= ${answer.value}$`));
    }
  });
});

describe('Kesik', () => {
  it('Heron’s triangles add up to the area of every section', () => {
    const random = seeded(6);
    for (const kind of KINDS) {
      const solid = buildSolid(DEFAULT_SPECS[kind]);
      for (let i = 0; i < 40; i++) {
        const result = cut(solid, newTask(solid, random));
        if (!result.ok) throw new Error(result.reason);
        const { sides, area } = result.section;
        const steps = sectionSolution(result.section);
        const parts = steps.find(({ name }) => name === 'heron')!.math.slice(1).map((line) => Number(/S [=≈] ([\d.]+)$/.exec(line)?.[1]));
        expect(parts).toHaveLength(sides.length - 2);
        expect(Math.abs(parts.reduce((sum, part) => sum + part, 0) - area)).toBeLessThan(0.03);
      }
    }
  });
});

describe('Aýlanma', () => {
  const task = (question: RoundTask['question'], solid: RoundTask['solid'], tilt: number, at: number): RoundTask => ({ question, solid, plane: { tilt, at }, options: [], correct: 0 });
  const names = (steps: readonly Step[]) => steps.map(({ name }) => name);

  it('compares θ with γ = arctg(h/r) for the cone', () => {
    const steps = roundSolution(task('coneCurve', { kind: 'cone', r: 4, h: 8 }, 30, 3));
    expect(names(steps)).toEqual(['roundGamma', 'roundCompare']);
    expect(lineOf(steps, 'roundGamma')).toContain('63.4');
    expect(last(steps)).toBe('θ = 30° < γ ≈ 63.4°');
    expect(last(roundSolution(task('coneCurve', { kind: 'cone', r: 5, h: 5 }, 45, 2)))).toBe('θ = γ = 45°');
    expect(names(roundSolution(task('coneCurve', { kind: 'cone', r: 4, h: 8 }, 0, 3)))).toEqual(['roundLevel']);
  });

  it('finds the radius of the sphere’s cut by Pythagoras', () => {
    const steps = roundSolution(task('sphereRadius', { kind: 'sphere', R: 13 }, 0, 8));
    expect(names(steps)).toEqual(['roundRight', 'roundRoot']);
    expect(lineOf(steps, 'roundRight')).toBe('r² = R² − d² = 13² − (−5)² = 169 − 25 = 144');
    expect(last(steps)).toBe('r = √144 = 12');
  });

  it('takes the area of a circle or of a whole ellipse', () => {
    const sphere = roundSolution(task('sectionArea', { kind: 'sphere', R: 13 }, 0, 18));
    expect(names(sphere)).toEqual(['roundRight', 'roundCircleArea']);
    expect(last(sphere)).toBe('S = πr² = 144π');
    const cylinder = roundSolution(task('sectionArea', { kind: 'cylinder', r: 3, h: 12 }, 60, 6));
    expect(names(cylinder)).toEqual(['roundAxes', 'roundEllipseArea']);
    expect(lineOf(cylinder, 'roundAxes')).toBe('b = r = 3\na = r/cos θ = 3/cos 60° = 3/0.5 = 6');
    expect(last(cylinder)).toBe('S = πab = π·6·3 = 18π');
  });

  it('checks the ends of the cylinder’s ellipse against both bases', () => {
    const part = roundSolution(task('cylinderShape', { kind: 'cylinder', r: 4, h: 6 }, 60, 3));
    expect(names(part)).toEqual(['roundReach']);
    expect(part[0]?.math).toEqual(['r·tg θ = 4·tg 60° ≈ 6.9', '3 − 6.9 ≈ −3.9 < 0', '3 + 6.9 ≈ 9.9 > 6']);
    const whole = roundSolution(task('cylinderShape', { kind: 'cylinder', r: 2, h: 8 }, 45, 4));
    expect(whole[0]?.math).toEqual(['r·tg θ = 2·tg 45° = 2', '4 − 2 = 2 ≥ 0', '4 + 2 = 6 ≤ 8']);
    expect(names(roundSolution(task('cylinderShape', { kind: 'cylinder', r: 3, h: 8 }, 90, 1.5)))).toEqual(['roundUpright']);
    expect(names(roundSolution(task('cylinderShape', { kind: 'cylinder', r: 3, h: 8 }, 0, 2)))).toEqual(['roundLevel']);
  });

  it('ends with the answer of the task', () => {
    for (let i = 0; i < ROUNDS; i++) {
      const made = newRoundTask(seededTask(i));
      const answer = made.options[made.correct]!;
      const end = last(roundSolution(made));
      if (answer.kind === 'length') expect(end).toMatch(new RegExp(`= ${answer.value}$`));
      if (answer.kind === 'area') expect(end).toMatch(new RegExp(`= ${answer.value}π$`));
      // A rounded end that would land on 0 or h is written with two decimals, so no line contradicts its sign.
      if (made.question === 'cylinderShape' && made.plane.tilt % 90 !== 0) {
        for (const line of roundSolution(made)[0]!.math.slice(1)) {
          const [, value, sign, bound] = /([−\d.]+) ([<>≤≥]) ([\d.]+)$/.exec(line)!;
          const x = Number(value!.replace('−', '-'));
          expect(sign === '<' ? x < Number(bound) : sign === '>' ? x > Number(bound) : sign === '≤' ? x <= Number(bound) : x >= Number(bound), line).toBe(true);
        }
      }
    }
  });
});
