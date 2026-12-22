import { at } from '../../domain/at';
import type { Section } from '../../domain/section';
import { length, sub } from '../../domain/vector';
import { step, type Step } from './step';

/** Names for the corners of the section: free of the solid's own letters and of P, Q, R. */
export const CORNERS = ['K', 'L', 'M', 'N', 'T', 'U'] as const;

/** Two decimals, and "=" only when nothing is lost. */
function rounded(value: number): [is: string, text: string] {
  const text = String(Math.round(value * 100) / 100);
  return [Math.abs(value - Number(text)) < 1e-6 ? '=' : '≈', text];
}
const equals = (value: number) => rounded(value).join(' ');

/**
 * The area from the lengths alone: the diagonals from K split the section into triangles,
 * and Heron's formula gives each.
 */
export function sectionSolution({ polygon, area }: Section): Step[] {
  const count = polygon.length;
  const between = (i: number, j: number) => length(sub(at(polygon, i), at(polygon, j)));
  const name = (...corners: number[]) => corners.map((i) => at(CORNERS, i)).join('');
  const sides = polygon.map((_, i) => `${name(i, (i + 1) % count)} ${equals(between(i, (i + 1) % count))}`);
  const diagonals = Array.from({ length: count - 3 }, (_, i) => `${name(0, i + 2)} ${equals(between(0, i + 2))}`);
  const triangles = Array.from({ length: count - 2 }, (_, i) => {
    const [a, b, c] = [between(0, i + 1), between(i + 1, i + 2), between(0, i + 2)];
    const p = (a + b + c) / 2;
    return { corners: [0, i + 1, i + 2], p, area: Math.sqrt(p * (p - a) * (p - b) * (p - c)) };
  });
  const lines = triangles.map(({ corners, p, area: part }) => `${name(...corners)}:  p ${equals(p)},  S ${equals(part)}`);
  return [
    step('sides', sides.join(';  ')),
    ...(diagonals.length > 0 ? [step('diagonals', diagonals.join(';  '))] : []),
    step('heron', 'S = √(p(p − a)(p − b)(p − c)),  p = (a + b + c)/2', ...lines),
    ...(triangles.length > 1 ? [step('addAreas', `S = ${triangles.map(({ area: part }) => rounded(part)[1]).join(' + ')} ${equals(area)}`)] : []),
  ];
}
