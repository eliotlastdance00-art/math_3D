/**
 * Funksiýa tasks (design §4): the shape of the level curves, the sign of f′x or f′y at A,
 * and the value of f′x at A. Every function is a polynomial with small whole coefficients,
 * so the right answer is worked out exactly here, not by the picture's numeric derivative.
 */
export const SURFACE_QUESTIONS = ['level', 'signX', 'signY', 'slopeX'] as const;
export type SurfaceQuestion = (typeof SURFACE_QUESTIONS)[number];

export const SHAPES = ['circles', 'ellipses', 'hyperbolas', 'lines'] as const;
export type Shape = (typeof SHAPES)[number];
export const SIGNS = ['positive', 'negative', 'zero'] as const;
export type Sign = (typeof SIGNS)[number];

export type SurfaceChoice = { kind: 'shape'; value: Shape } | { kind: 'sign'; value: Sign } | { kind: 'number'; value: number };

/** f = a·x² + b·y² + c·xy + d·x + e·y. */
export interface Quadratic {
  a: number;
  b: number;
  c: number;
  d: number;
  e: number;
}

export interface SurfaceTask {
  question: SurfaceQuestion;
  quadratic: Quadratic;
  /** As typed in the formula field. */
  formula: string;
  /** A(x₀; y₀): whole numbers, so f′ at A is whole too. */
  point: { x0: number; y0: number };
  options: readonly SurfaceChoice[];
  correct: number;
}

type Random = () => number;
const TRIES = 5000;
/** A in the square, away from its edge so the tangent fits in the picture. */
const POINTS = [-1, 0, 1];

const pick = <T>(random: Random, items: readonly T[]): T => items[Math.floor(random() * items.length)] as T;
const between = (random: Random, low: number, high: number) => low + Math.floor(random() * (high - low + 1));

export const valueAt = ({ a, b, c, d, e }: Quadratic, x: number, y: number) => a * x * x + b * y * y + c * x * y + d * x + e * y;
export const slopeXAt = ({ a, c, d }: Quadratic, x: number, y: number) => 2 * a * x + c * y + d;
export const slopeYAt = ({ b, c, e }: Quadratic, x: number, y: number) => 2 * b * y + c * x + e;

/** "x^2 - 2y^2 + xy + 3x": the coefficient 1 is left out, as on the board. */
export function formulaText({ a, b, c, d, e }: Quadratic): string {
  const terms: [number, string][] = [
    [a, 'x^2'],
    [b, 'y^2'],
    [c, 'xy'],
    [d, 'x'],
    [e, 'y'],
  ];
  const text = terms
    .filter(([k]) => k !== 0)
    .map(([k, name], i) => {
      const size = Math.abs(k) === 1 ? '' : String(Math.abs(k));
      const sign = k < 0 ? (i === 0 ? '-' : ' - ') : i === 0 ? '' : ' + ';
      return `${sign}${size}${name}`;
    })
    .join('');
  return text || '0';
}

/** What z = C cuts out of a quadratic, for C away from the vertex value. */
export function shapeOf({ a, b, c, d, e }: Quadratic): Shape | null {
  if (a === 0 && b === 0 && c === 0) return d !== 0 || e !== 0 ? 'lines' : null;
  // The sign of the discriminant of the quadratic part [2].
  const discriminant = c * c - 4 * a * b;
  if (discriminant < 0) return a === b && c === 0 ? 'circles' : 'ellipses';
  if (discriminant > 0) return 'hyperbolas';
  return null;
}

/** One function of each shape, drawn at random; its shape must be the one asked for. */
function levelQuadratic(random: Random, shape: Shape): Quadratic {
  const k = () => between(random, 1, 3);
  const flip = () => (random() < 0.5 ? 1 : -1);
  switch (shape) {
    case 'circles': {
      const a = k() * flip();
      return { a, b: a, c: 0, d: 0, e: 0 };
    }
    case 'ellipses': {
      const s = flip();
      const a = k();
      const b = a + between(random, 1, 3);
      return random() < 0.5 ? { a: s * a, b: s * b, c: 0, d: 0, e: 0 } : { a: s * b, b: s * a, c: 0, d: 0, e: 0 };
    }
    case 'hyperbolas': {
      if (random() < 0.3) return { a: 0, b: 0, c: k() * flip(), d: 0, e: 0 };
      const s = flip();
      return { a: s * k(), b: -s * k(), c: 0, d: 0, e: 0 };
    }
    case 'lines':
      return { a: 0, b: 0, c: 0, d: k() * flip(), e: k() * flip() };
  }
}

function randomQuadratic(random: Random): Quadratic {
  const k = () => between(random, -2, 2);
  return { a: k(), b: k(), c: random() < 0.4 ? k() : 0, d: k(), e: k() };
}

const signOf = (value: number): Sign => (value > 0 ? 'positive' : value < 0 ? 'negative' : 'zero');

/** The right value among the usual slips: the other partial derivative, the sign turned, a term forgotten. */
function slopeOptions(q: Quadratic, x0: number, y0: number): { options: SurfaceChoice[]; correct: number } {
  const right = slopeXAt(q, x0, y0);
  const slips = [slopeYAt(q, x0, y0), -right, 2 * q.a * x0, right - q.d, q.a * x0 * x0 + q.d, right + 1, right - 1, right + 2, right - 2];
  const others = [...new Set(slips.filter((value) => value !== right))].slice(0, 3);
  const values = [right, ...others].sort((p, r) => p - r);
  return { options: values.map((value) => ({ kind: 'number', value })), correct: values.indexOf(right) };
}

export function newSurfaceTask(random: Random, question: SurfaceQuestion = pick(random, SURFACE_QUESTIONS)): SurfaceTask {
  if (question === 'level') {
    const shape = pick(random, SHAPES);
    const quadratic = levelQuadratic(random, shape);
    return {
      question,
      quadratic,
      formula: formulaText(quadratic),
      point: { x0: 1, y0: 1 },
      options: SHAPES.map((value) => ({ kind: 'shape', value })),
      correct: SHAPES.indexOf(shape),
    };
  }
  // The three signs equally often: draw until the wanted one comes.
  const wanted = pick(random, SIGNS);
  for (let i = 0; i < TRIES; i++) {
    const quadratic = randomQuadratic(random);
    if (shapeOf(quadratic) === null) continue;
    const point = { x0: pick(random, POINTS), y0: pick(random, POINTS) };
    const slope = question === 'signY' ? slopeYAt(quadratic, point.x0, point.y0) : slopeXAt(quadratic, point.x0, point.y0);
    if (question !== 'slopeX' && signOf(slope) !== wanted) continue;
    // A value of f in the picture's box: the point A must be on the drawn surface.
    if (Math.abs(valueAt(quadratic, point.x0, point.y0)) > 3.5) continue;
    const base = { question, quadratic, formula: formulaText(quadratic), point };
    if (question === 'slopeX') return { ...base, ...slopeOptions(quadratic, point.x0, point.y0) };
    return { ...base, options: SIGNS.map((value) => ({ kind: 'sign', value })), correct: SIGNS.indexOf(signOf(slope)) };
  }
  throw new Error('no task found: the conditions are too strict');
}

export const checkSurfaceGuess = (task: SurfaceTask, option: number): boolean => option === task.correct;
