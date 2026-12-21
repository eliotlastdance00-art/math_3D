/**
 * A sequence xₙ = f(n), n = 1, 2, 3, … and what can be said of its first terms. A computer sees
 * finitely many terms: every answer here is about n ≤ the number checked, never about all n.
 */
import type { Formula } from './formula';

/** The terms x₁ … x_count; NaN where a term is not defined. */
export function terms(f: Formula, count: number): number[] {
  return Array.from({ length: count }, (_, i) => {
    const value = f(i + 1, 0);
    return Number.isFinite(value) ? value : NaN;
  });
}

/**
 * Is xₙ in the ε neighbourhood of a, |xₙ − a| < ε? The inequality is strict, as in the book:
 * a term at the edge, such as 1 + 1/10 for a = 1, ε = 0,1, is outside, whatever rounding gives.
 */
export const isNear = (value: number, a: number, epsilon: number): boolean =>
  Number.isFinite(value) && Math.abs(value - a) < epsilon - 1e-12;

export interface Neighbourhood {
  /** n of the terms outside (a − ε; a + ε), among those checked. */
  outside: number[];
  /** The last of them: for n > n₀ every checked term is inside. 0 if none is outside. */
  n0: number;
  /**
   * Whether the terms settle inside within the check: none outside in its later half. If not,
   * either a is not the limit, or this ε needs an n₀ beyond the terms checked.
   */
  isSettled: boolean;
}

export function neighbourhood(values: readonly number[], a: number, epsilon: number): Neighbourhood {
  const outside = values.flatMap((value, i) => (isNear(value, a, epsilon) ? [] : [i + 1]));
  const n0 = outside[outside.length - 1] ?? 0;
  return { outside, n0, isSettled: n0 <= values.length / 2 };
}

/** The book's words [§ 2.1, 3]: increasing, decreasing, non-decreasing, non-increasing. */
export type Monotony = 'increasing' | 'decreasing' | 'nonDecreasing' | 'nonIncreasing' | 'constant' | 'none';

/** Past these sizes 2ⁿ soon overflows and (1/2)ⁿ soon becomes 0: such terms say nothing. */
const isBeyondNumbers = (value: number) => Math.abs(value) > 1e280 || (value !== 0 && Math.abs(value) < 1e-280);

export function monotony(all: readonly number[]): Monotony {
  const end = all.findIndex(isBeyondNumbers);
  const values = end === -1 ? all : all.slice(0, end);
  if (values.some((value) => !Number.isFinite(value))) return 'none';
  // sin πn is 0 but for rounding.
  if (values.every((value) => Math.abs(value) < 1e-10)) return 'constant';
  // Rounding makes equal terms differ a little, in proportion to their own size: that counts as none.
  const steps = values.slice(1).map((value, i) => {
    const before = values[i]!;
    const step = value - before;
    return Math.abs(step) <= 1e-12 * Math.max(Math.abs(value), Math.abs(before)) ? 0 : step;
  });
  const up = steps.filter((d) => d > 0).length;
  const down = steps.filter((d) => d < 0).length;
  const flat = steps.length - up - down;
  if (up === 0 && down === 0) return 'constant';
  if (down === 0) return flat === 0 ? 'increasing' : 'nonDecreasing';
  if (up === 0) return flat === 0 ? 'decreasing' : 'nonIncreasing';
  return 'none';
}

/** The least and the greatest of the defined terms. */
export function range(values: readonly number[]): { low: number; high: number } | null {
  const defined = values.filter(Number.isFinite);
  if (defined.length === 0) return null;
  return { low: Math.min(...defined), high: Math.max(...defined) };
}
