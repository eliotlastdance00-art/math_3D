/**
 * Aýlanma tasks (design §6): which curve a plane cuts on a cone, the radius of a sphere's cut,
 * the area of a cut, and which shape a plane cuts from a cylinder. The numbers are chosen so the
 * answers come out whole (Pythagorean triples, cos 60° = 1/2) and no curve is too close to call.
 */
import type { RoundPlane, RoundSolid, SectionKind } from '../domain/roundSolids';
import type { Random } from './seed';

export const ROUND_QUESTIONS = ['coneCurve', 'sphereRadius', 'sectionArea', 'cylinderShape'] as const;
export type RoundQuestion = (typeof ROUND_QUESTIONS)[number];

export type Curve = 'circle' | 'ellipse' | 'parabola' | 'hyperbola';
export type Shape = 'circle' | 'ellipse' | 'ellipsePart' | 'rectangle';

export type RoundChoice =
  | { kind: 'curve'; value: Curve }
  | { kind: 'shape'; value: Shape }
  /** In cm. */
  | { kind: 'length'; value: number }
  /** value·π cm², or value cm² when withPi is false. */
  | { kind: 'area'; value: number; withPi: boolean };

export interface RoundTask {
  question: RoundQuestion;
  solid: RoundSolid;
  plane: RoundPlane;
  options: readonly RoundChoice[];
  correct: number;
}

export const CURVES: readonly Curve[] = ['circle', 'ellipse', 'parabola', 'hyperbola'];
export const SHAPES: readonly Shape[] = ['circle', 'ellipse', 'ellipsePart', 'rectangle'];

/** R, d and r with R² = d² + r²: the sphere, the plane's distance from its centre, the cut's radius. */
const TRIPLES: readonly (readonly [number, number, number])[] = [
  [5, 3, 4], [5, 4, 3], [10, 6, 8], [10, 8, 6], [13, 5, 12], [13, 12, 5],
  [15, 9, 12], [15, 12, 9], [17, 8, 15], [17, 15, 8], [20, 12, 16], [20, 16, 12],
];

const DEGREE = Math.PI / 180;
/** How far a cut's ends stay from a base, so the shape is plain to see and to compute. */
const MARGIN = 0.01;
const TRIES = 200;

const pick = <T>(random: Random, items: readonly T[]): T => items[Math.floor(random() * items.length)] as T;
const whole = (random: Random, from: number, to: number) => from + Math.floor(random() * (to - from + 1));
/** A multiple of 0.5 from `from` to `to`. */
const half = (random: Random, from: number, to: number) => whole(random, from * 2, to * 2) / 2;
const gammaOf = (r: number, h: number) => Math.atan2(h, r) / DEGREE;

/** The family of the curve on the cone's side: ellipsePart counts as ellipse. */
export function curveOf(kind: SectionKind): Curve | null {
  if (kind === 'ellipsePart') return 'ellipse';
  return kind === 'circle' || kind === 'ellipse' || kind === 'parabola' || kind === 'hyperbola' ? kind : null;
}

/** Draws until `make` gives something, or falls back to a case known to work. */
function tryFor<T>(make: () => T | null, fallback: T): T {
  for (let i = 0; i < TRIES; i++) {
    const made = make();
    if (made) return made;
  }
  return fallback;
}

function shuffled(random: Random, choices: readonly RoundChoice[]): { options: RoundChoice[]; correct: number } {
  const order = choices.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j] as number, order[i] as number];
  }
  return { options: order.map((i) => choices[i] as RoundChoice), correct: order.indexOf(0) };
}

type Cut = { solid: RoundSolid; plane: RoundPlane };

function coneCurve(random: Random): RoundTask {
  const roll = Math.floor(random() * 8);
  const curve: Curve = roll < 3 ? 'ellipse' : roll < 6 ? 'hyperbola' : roll < 7 ? 'parabola' : 'circle';
  const cone = (r: number, h: number, tilt: number): Cut => ({ solid: { kind: 'cone', r, h }, plane: { tilt, at: half(random, 0.5, h - 0.5) } });
  let cut: Cut;
  if (curve === 'parabola') {
    const size = whole(random, 3, 12);
    cut = cone(size, size, 45);
  } else if (curve === 'circle') {
    cut = cone(whole(random, 2, 10), whole(random, 2, 20), 0);
  } else {
    cut = tryFor(() => {
      const r = whole(random, 2, 10);
      const h = whole(random, 2, 20);
      const gamma = gammaOf(r, h);
      if (curve === 'ellipse') return gamma >= 10 ? cone(r, h, whole(random, 5, Math.floor(gamma - 5))) : null;
      return gamma <= 80 ? cone(r, h, whole(random, Math.ceil(gamma + 5), 85)) : null;
    }, cone(4, 8, curve === 'ellipse' ? 30 : 75));
  }
  return { question: 'coneCurve', ...cut, options: CURVES.map((value) => ({ kind: 'curve', value })), correct: CURVES.indexOf(curve) };
}

function sphereCut(random: Random) {
  const [R, d, r] = pick(random, TRIPLES);
  const at = random() < 0.5 ? R + d : R - d;
  return { R, d, r, cut: { solid: { kind: 'sphere', R }, plane: { tilt: 0, at } } satisfies Cut };
}

function sphereRadius(random: Random): RoundTask {
  const { R, d, r, cut } = sphereCut(random);
  const values: number[] = [];
  for (const value of [r, R - d, d, R]) {
    let next = value;
    for (let step = 1; values.includes(next); step++) next = value + (step % 2 ? 1 : -1) * Math.ceil(step / 2);
    values.push(next);
  }
  return { question: 'sphereRadius', ...cut, ...shuffled(random, values.map((value) => ({ kind: 'length', value }))) };
}

function sectionArea(random: Random): RoundTask {
  if (random() < 0.5) {
    const { R, d, r, cut } = sphereCut(random);
    // The slips: π left out, R − d taken for r, r not squared, d taken for r. The first three that
    // differ from the rest are used: in (15, 12, 9) the second and the third are both 9π.
    const slips: RoundChoice[] = [
      { kind: 'area', value: r * r, withPi: false },
      { kind: 'area', value: (R - d) ** 2, withPi: true },
      { kind: 'area', value: r, withPi: true },
      { kind: 'area', value: d * d, withPi: true },
    ];
    const choices: RoundChoice[] = [{ kind: 'area', value: r * r, withPi: true }];
    for (const slip of slips) if (choices.length < 4 && !choices.some((choice) => JSON.stringify(choice) === JSON.stringify(slip))) choices.push(slip);
    return { question: 'sectionArea', ...cut, ...shuffled(random, choices) };
  }
  // r starts at 3: at r = 2 the slip 2r gives the same number as r².
  const r = whole(random, 3, 5);
  const h = Math.min(20, Math.ceil(3.47 * r) + 1);
  const choices: RoundChoice[] = [
    { kind: 'area', value: 2 * r * r, withPi: true },
    { kind: 'area', value: r * r, withPi: true },
    { kind: 'area', value: 2 * r, withPi: true },
    { kind: 'area', value: 2 * r * r, withPi: false },
  ];
  return { question: 'sectionArea', solid: { kind: 'cylinder', r, h }, plane: { tilt: 60, at: h / 2 }, ...shuffled(random, choices) };
}

function cylinderShape(random: Random): RoundTask {
  const shape = pick(random, SHAPES);
  const cylinder = (r: number, h: number, tilt: number, at: number): Cut => ({ solid: { kind: 'cylinder', r, h }, plane: { tilt, at } });
  let cut: Cut;
  if (shape === 'circle') {
    const h = whole(random, 2, 20);
    cut = cylinder(whole(random, 2, 10), h, 0, half(random, 0.5, h - 0.5));
  } else if (shape === 'rectangle') {
    const r = whole(random, 2, 10);
    cut = cylinder(r, whole(random, 2, 20), 90, half(random, 0, r - 0.5));
  } else {
    const wanted = shape === 'ellipse';
    cut = tryFor(
      () => {
        const r = whole(random, 2, 8);
        const h = whole(random, 2, 20);
        const tilt = whole(random, 10, 70);
        const at = half(random, 0.5, h - 0.5);
        const reach = r * Math.tan(tilt * DEGREE);
        const fits = at - reach >= MARGIN && at + reach <= h - MARGIN;
        const spills = at - reach <= -MARGIN || at + reach >= h + MARGIN;
        return (wanted ? fits : spills) ? cylinder(r, h, tilt, at) : null;
      },
      wanted ? cylinder(2, 8, 30, 4) : cylinder(4, 6, 60, 3),
    );
  }
  return { question: 'cylinderShape', ...cut, options: SHAPES.map((value) => ({ kind: 'shape', value })), correct: SHAPES.indexOf(shape) };
}

const MAKERS: Record<RoundQuestion, (random: Random) => RoundTask> = { coneCurve, sphereRadius, sectionArea, cylinderShape };

export function newRoundTask(random: Random): RoundTask {
  return MAKERS[ROUND_QUESTIONS[Math.floor(random() * ROUND_QUESTIONS.length)] as RoundQuestion](random);
}
