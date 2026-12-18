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

/** ∂f/∂x by the central difference. */
export const partialX = (f: Formula, x: number, y: number): number => (f(x + H, y) - f(x - H, y)) / (2 * H);
/** ∂f/∂y by the central difference. */
export const partialY = (f: Formula, x: number, y: number): number => (f(x, y + H) - f(x, y - H)) / (2 * H);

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
