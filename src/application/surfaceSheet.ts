/**
 * What the Funksiýa worksheet asks and answers: three level curves to draw, and the partial
 * derivatives and tangent plane at A. The plane is the book's: z − z₀ = f′x(x − x₀) + f′y(y − y₀)
 * (Aşyrow et al., Ýokary matematika II, 2012, §6).
 */
import type { Formula } from '../domain/formula';
import { hasTangentPlane, levelSegments, partialX, partialY, sampleGrid, type Square } from '../domain/surface';

/** Cells for finding the levels and drawing their curves on paper. */
export const SHEET_CELLS = 48;
/** The heights a level may have: the picture on screen shows no more. */
const REACH = 4;
const round3 = (value: number) => Math.round(value * 1000) / 1000;
/** Round steps between levels, so the pupil can work them out by hand. */
const STEPS = [2, 1, 0.5, 0.25, 0.2, 0.1];

/**
 * Up to three different levels, spread over the heights the function takes on the square:
 * multiples of the largest round step that fits four times, and never the very top or bottom,
 * where the curve would shrink to a point.
 */
export function sheetLevels(f: Formula, square: Square): number[] {
  const heights = sampleGrid(f, square, SHEET_CELLS)
    .z.flat()
    .filter((z) => Number.isFinite(z))
    .map((z) => Math.max(-REACH, Math.min(REACH, z)));
  if (heights.length === 0) return [];
  const low = Math.min(...heights);
  const high = Math.max(...heights);
  const range = high - low;
  // A little slack: the hill e^(−x² − y²) never quite reaches 0 on the square.
  const step = STEPS.find((s) => s <= (range / 4) * 1.05) ?? 0.1;
  // + 0 turns −0 into 0.
  const levels = [1, 2, 3].map((k) => Math.round((low + (range * k) / 4) / step) * step + 0).map((c) => Math.round(c * 1000) / 1000);
  const inside = (c: number) => c > low + range * 0.03 && c < high - range * 0.03;
  return [...new Set(levels)].filter((c) => inside(c) && levelSegments(f, c, square, SHEET_CELLS).length > 0);
}

export interface TangentPlane {
  x0: number;
  y0: number;
  z0: number;
  fx: number;
  fy: number;
  /** Whether the numbers are exact or rounded to thousandths. */
  isExact: boolean;
}

/** The tangent plane at A, or null where there is none: at a hole, an edge or a corner of the surface. */
export function tangentPlane(f: Formula, x0: number, y0: number): TangentPlane | null {
  const raw = [f(x0, y0), partialX(f, x0, y0), partialY(f, x0, y0)];
  if (!raw.every(Number.isFinite) || !hasTangentPlane(f, x0, y0)) return null;
  const [z0 = 0, fx = 0, fy = 0] = raw.map(round3);
  // The central difference of a polynomial of degree 2 is exact up to rounding.
  const isExact = raw.every((value) => Math.abs(value - round3(value)) < 1e-6);
  return { x0, y0, z0, fx, fy, isExact };
}
