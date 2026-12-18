import { add, cross, dot, length, scale, unit, type Vec3 } from './vector';

/** Rows of a 3×3 matrix: `m[i][j]` is row i, column j. */
export type Matrix3 = readonly [Vec3, Vec3, Vec3];
type Index = 0 | 1 | 2;

/** The identity matrix, E in the textbook [1, p. 45]. */
export const IDENTITY: Matrix3 = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];

/** Below this |det| the cube has no volume left. Entries are multiples of 0.5, so det is exact. */
const FLAT = 1e-9;
const CLOSE = 1e-9;

/** A·v. */
export const apply = ([a, b, c]: Matrix3, v: Vec3): Vec3 => [dot(a, v), dot(b, v), dot(c, v)];

/** Where the matrix sends i, j or k: column 0, 1 or 2. */
export const column = (m: Matrix3, j: Index): Vec3 => [m[0][j], m[1][j], m[2][j]];

export const transpose = (m: Matrix3): Matrix3 => [column(m, 0), column(m, 1), column(m, 2)];

/** det A = a · (b × c) for the rows a, b, c: the signed volume they span [1, p. 98]. */
export const determinant = ([a, b, c]: Matrix3): number => dot(a, cross(b, c));

export interface Effect {
  /** How many times the volume grows: |det A|. */
  volumeFactor: number;
  /** det A = 0: the cube becomes a flat shape or a line. */
  isFlat: boolean;
  /** det A < 0: the cube comes out as its mirror image (a left-handed basis). */
  isMirror: boolean;
}

export function effectOf(m: Matrix3): Effect {
  const det = determinant(m);
  const isFlat = Math.abs(det) < FLAT;
  return { volumeFactor: isFlat ? 0 : Math.abs(det), isFlat, isMirror: !isFlat && det < 0 };
}

const combine = (m: Matrix3, k: number, n: Matrix3, l: number): Matrix3 => [
  add(scale(m[0], k), n[0], l),
  add(scale(m[1], k), n[1], l),
  add(scale(m[2], k), n[2], l),
];

const isClose = (m: Matrix3, n: Matrix3) =>
  m.every((row, i) => row.every((value, j) => Math.abs(value - (n[i as Index][j as Index])) < CLOSE));

const product = (m: Matrix3, n: Matrix3): Matrix3 => {
  const columns = transpose(n);
  return [apply(columns, m[0]), apply(columns, m[1]), apply(columns, m[2])];
};

export interface Rotation {
  /** Unit vector; the turn is anticlockwise seen from its tip. */
  axis: Vec3;
  /** Radians, in (0, π]. */
  angle: number;
}

/** The axis and angle when `m` turns space without stretching or mirroring it; else null. */
export function rotationOf(m: Matrix3): Rotation | null {
  const isTurn = isClose(product(transpose(m), m), IDENTITY) && Math.abs(determinant(m) - 1) < CLOSE;
  if (!isTurn || isClose(m, IDENTITY)) return null;
  const angle = Math.acos(Math.min(1, Math.max(-1, (m[0][0] + m[1][1] + m[2][2] - 1) / 2)));
  const spin: Vec3 = [m[2][1] - m[1][2], m[0][2] - m[2][0], m[1][0] - m[0][1]];
  if (length(spin) > CLOSE) return { axis: unit(spin), angle };
  // Half a turn: spin is zero, but (m + E) / 2 = axis · axisᵀ, so its longest column is the axis.
  const half = combine(m, 0.5, IDENTITY, 0.5);
  const columns = [column(half, 0), column(half, 1), column(half, 2)];
  const longest = columns.reduce((best, next) => (length(next) > length(best) ? next : best));
  return { axis: unit(longest), angle };
}

/** Rodrigues: E·cos θ + [u]× sin θ + u·uᵀ (1 − cos θ). */
function turn({ axis: [x, y, z], angle }: Rotation): Matrix3 {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const k = 1 - c;
  return [
    [c + x * x * k, x * y * k - z * s, x * z * k + y * s],
    [y * x * k + z * s, c + y * y * k, y * z * k - x * s],
    [z * x * k - y * s, z * y * k + x * s, c + z * z * k],
  ];
}

/**
 * The matrix at moment t of the animation from E (t = 0) to `m` (t = 1): (1 − t)·E + t·m.
 * A rotation turns by angle·t instead, because the straight line would shrink the cube halfway.
 */
export function transition(m: Matrix3, t: number): Matrix3 {
  const rotation = rotationOf(m);
  if (rotation) return t >= 1 ? m : turn({ ...rotation, angle: rotation.angle * t });
  return combine(IDENTITY, 1 - t, m, t);
}
