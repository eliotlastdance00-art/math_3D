import type { Formula } from './formula';

/** A rectangle of the xy plane. */
export interface Square {
  from: number;
  to: number;
}
/** Where the surface is drawn: x, y ∈ [−2; 2]. */
export const SQUARE: Square = { from: -2, to: 2 };

/** Step of the central difference: small, but far above the rounding of doubles. */
const H = 1e-4;

/** Slopes from the two sides closer than this are the same: only rounding parts them. */
const SAME_SLOPE = 1e-6;

/**
 * g′(0) by the central difference, or NaN where there is none. The central difference alone gives
 * |t| the slope 0 at its corner, so the slopes from the two sides are compared: on a smooth curve
 * the gap between them shrinks with the step, at a corner it stays. A slope that grows as the step
 * shrinks is a vertical tangent.
 */
function slopeAtZero(g: (t: number) => number): number {
  const middle = g(0);
  const measure = (h: number) => {
    const [left, right] = [(middle - g(-h)) / h, (g(h) - middle) / h];
    return { slope: (left + right) / 2, gap: Math.abs(right - left) };
  };
  const [wide, narrow] = [measure(H), measure(H / 10)];
  if (!Number.isFinite(wide.gap) || !Number.isFinite(narrow.gap)) return NaN;
  const size = 1 + Math.abs(wide.slope);
  const isCorner = narrow.gap > SAME_SLOPE * size && narrow.gap > wide.gap / 2;
  const isVertical = Math.abs(narrow.slope) > 1.5 * size;
  return isCorner || isVertical ? NaN : wide.slope;
}

/** ∂f/∂x, or NaN where it does not exist. */
export const partialX = (f: Formula, x: number, y: number): number => slopeAtZero((t) => f(x + t, y));
/** ∂f/∂y, or NaN where it does not exist. */
export const partialY = (f: Formula, x: number, y: number): number => slopeAtZero((t) => f(x, y + t));

/**
 * Whether the surface has a tangent plane at a point. Both partial derivatives are not enough:
 * √|xy| has them at 0, and a corner there. On a plane the slope along each diagonal follows
 * from the two partial derivatives, f′x ± f′y.
 */
export function hasTangentPlane(f: Formula, x: number, y: number): boolean {
  const [fx, fy] = [partialX(f, x, y), partialY(f, x, y)];
  return [1, -1].every((way) => {
    const slope = slopeAtZero((t) => f(x + t, y + way * t));
    return Math.abs(slope - (fx + way * fy)) < 1e-3 * (1 + Math.abs(fx) + Math.abs(fy));
  });
}

export interface Grid {
  /** The same steps serve x and y. */
  xs: number[];
  /** z[row][column]: row along y, column along x. */
  z: number[][];
}

/** f at (cells + 1)² points, corner to corner. */
export function sampleGrid(f: Formula, { from, to }: Square, cells: number): Grid {
  const xs = Array.from({ length: cells + 1 }, (_, i) => from + ((to - from) * i) / cells);
  return { xs, z: xs.map((y) => xs.map((x) => f(x, y))) };
}

export type Point2 = readonly [number, number];
export type Segment2 = readonly [Point2, Point2];

/**
 * The level curve f(x, y) = c as short segments, by marching squares. A cell with a value
 * that is not a finite number is left out: there the function is not defined.
 */
export function levelSegments(f: Formula, c: number, square: Square, cells: number): Segment2[] {
  const { xs, z } = sampleGrid(f, square, cells);
  const segments: Segment2[] = [];
  for (let row = 0; row < cells; row++) {
    for (let col = 0; col < cells; col++) {
      const [x0, x1, y0, y1] = [xs[col]!, xs[col + 1]!, xs[row]!, xs[row + 1]!];
      // Corners anticlockwise from (x0, y0).
      const corners: [number, number, number][] = [
        [x0, y0, z[row]![col]!],
        [x1, y0, z[row]![col + 1]!],
        [x1, y1, z[row + 1]![col + 1]!],
        [x0, y1, z[row + 1]![col]!],
      ];
      if (corners.some(([, , value]) => !Number.isFinite(value))) continue;
      const crossings: Point2[] = [];
      for (let i = 0; i < 4; i++) {
        const [ax, ay, a] = corners[i]!;
        const [bx, by, b] = corners[(i + 1) % 4]!;
        if (a >= c === b >= c) continue;
        const t = (c - a) / (b - a);
        crossings.push([ax + (bx - ax) * t, ay + (by - ay) * t]);
      }
      if (crossings.length === 2) segments.push([crossings[0]!, crossings[1]!]);
      else if (crossings.length === 4) {
        // A saddle cell: the value at the centre says which corners belong together.
        const centre = f((x0 + x1) / 2, (y0 + y1) / 2);
        const [p, q, r, s] = crossings as [Point2, Point2, Point2, Point2];
        const firstAbove = corners[0]![2] >= c;
        if (centre >= c === firstAbove) segments.push([p, q], [r, s]);
        else segments.push([s, p], [q, r]);
      }
    }
  }
  return segments;
}

export type Point3 = readonly [number, number, number];

/**
 * The curve where the plane y = at (along 'x') or x = at (along 'y') cuts the surface,
 * as runs of points: a run ends where the function is not defined.
 */
export function sectionCurve(f: Formula, along: 'x' | 'y', at: number, { from, to }: Square, steps: number): Point3[][] {
  const runs: Point3[][] = [];
  let run: Point3[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = from + ((to - from) * i) / steps;
    const [x, y] = along === 'x' ? [t, at] : [at, t];
    const z = f(x, y);
    if (Number.isFinite(z)) run.push([x, y, z]);
    else if (run.length) {
      runs.push(run);
      run = [];
    }
  }
  if (run.length) runs.push(run);
  return runs.filter((points) => points.length > 1);
}

/** Ends closer than this are the same point: neighbouring cells work out a shared crossing apart. */
const SAME = 1e-7;
const keyOf = ([x, y]: Point2) => `${Math.round(x / SAME)},${Math.round(y / SAME)}`;

/**
 * The segments joined end to end into pieces of curve, each an unbroken line of points; a closed
 * curve ends where it starts. Needed to dash a curve evenly and to name each piece of it once.
 */
export function chainSegments(segments: readonly Segment2[]): Point2[][] {
  const at = new Map<string, number[]>();
  segments.forEach(([a, b], i) => {
    for (const end of [a, b]) at.set(keyOf(end), [...(at.get(keyOf(end)) ?? []), i]);
  });
  // Where the curve goes through a corner of the grid, marching squares gives segments of no length.
  const used = new Set(segments.flatMap(([a, b], i) => (keyOf(a) === keyOf(b) ? [i] : [])));
  /** From `from`, along unused segments, as far as they go. */
  const walk = (from: Point2): Point2[] => {
    const line: Point2[] = [];
    let here = from;
    for (;;) {
      const next = (at.get(keyOf(here)) ?? []).find((i) => !used.has(i));
      if (next === undefined) return line;
      used.add(next);
      const [a, b] = segments[next]!;
      here = keyOf(a) === keyOf(here) ? b : a;
      line.push(here);
    }
  };
  const pieces: Point2[][] = [];
  segments.forEach(([a, b], i) => {
    if (used.has(i)) return;
    used.add(i);
    const forward = walk(b);
    const backward = walk(a);
    pieces.push([...backward.reverse(), a, b, ...forward]);
  });
  return pieces;
}
