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

export function monotony(values: readonly number[]): Monotony {
  if (values.some((value) => !Number.isFinite(value))) return 'none';
  const steps = values.slice(1).map((value, i) => value - values[i]!);
  // Rounding makes equal terms differ a little: smaller differences count as none.
  const tiny = 1e-12 * Math.max(1, ...values.map(Math.abs));
  const up = steps.filter((d) => d > tiny).length;
  const down = steps.filter((d) => d < -tiny).length;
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
