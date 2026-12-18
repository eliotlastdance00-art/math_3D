import type { Matrix3 } from '../domain/matrix';
import type { Vec3 } from '../domain/vector';

/** What a student may type into the matrix (design §5). */
export const ENTRY_LIMITS = { min: -10, max: 10, step: 0.5 } as const;

/** A number as typed: comma or point, and the typographic minus too. `null` when not allowed. */
export function parseEntry(text: string): number | null {
  const plain = text.trim().replace('−', '-').replace(',', '.');
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(plain)) return null;
  const value = Number(plain) + 0;
  const { min, max, step } = ENTRY_LIMITS;
  const isStep = Number.isInteger(value / step);
  return value >= min && value <= max && isStep ? value : null;
}

type Index = 0 | 1 | 2;

/** The same matrix with one number changed. */
export function withEntry(m: Matrix3, row: Index, col: Index, value: number): Matrix3 {
  const change = (r: Vec3, i: Index): Vec3 =>
    i !== row ? r : [col === 0 ? value : r[0], col === 1 ? value : r[1], col === 2 ? value : r[2]];
  return [change(m[0], 0), change(m[1], 1), change(m[2], 2)];
}
