import { determinant, type Matrix3 } from '../../domain/matrix';
import type { MatrixTask } from '../matrixTask';
import { factor, num, step, type Step } from './step';

const minor = (m: Matrix3, col: 0 | 1 | 2) => {
  const [p, q] = ([[1, 2], [0, 2], [0, 1]] as const)[col];
  return { p: m[1][p], q: m[2][q], r: m[1][q], s: m[2][p], value: m[1][p] * m[2][q] - m[1][q] * m[2][p] };
};

/** det A along the first row, as it is worked out by hand. */
function determinantSteps(m: Matrix3): Step[] {
  const [a, b, c] = m[0];
  const [first, second, third] = [minor(m, 0), minor(m, 1), minor(m, 2)];
  const inside = ({ p, q, r, s }: typeof first) => `(${factor(p)}·${factor(q)} − ${factor(r)}·${factor(s)})`;
  const parts = [a * first.value, -b * second.value, c * third.value];
  return [
    step('expand', 'det A = a₁₁(a₂₂a₃₃ − a₂₃a₃₂) − a₁₂(a₂₁a₃₃ − a₂₃a₃₁) + a₁₃(a₂₁a₃₂ − a₂₂a₃₁)'),
    step('putNumbers', `det A = ${num(a)}·${inside(first)} − ${factor(b)}·${inside(second)} + ${factor(c)}·${inside(third)}`),
    step('brackets', `det A = ${num(a)}·${factor(first.value)} − ${factor(b)}·${factor(second.value)} + ${factor(c)}·${factor(third.value)}`),
    step('addUp', `det A = ${parts.map((part, i) => (i === 0 ? num(part) : factor(part))).join(' + ')} = ${num(determinant(m))}`),
  ];
}

/** How the task's answer is worked out by hand. */
export function matrixSolution({ matrix, question, basis }: MatrixTask): Step[] {
  if (question === 'arrow') {
    const unit = [0, 1, 2].map((i) => (i === basis ? 1 : 0));
    const name = 'ijk'[basis] as string;
    const rows = matrix.map((row, i) => `${'xyz'[i]}: ${row.map((k, j) => `${factor(k)}·${unit[j]}`).join(' + ')} = ${num(row[basis])}`);
    return [
      step('timesBasis', `${name} = (${unit.join('; ')})`, ...rows),
      step('column', `A·${name} = (${matrix.map((row) => num(row[basis])).join('; ')})`),
    ];
  }
  const det = determinant(matrix);
  const compared = det === 0 ? 'det A = 0' : `det A = ${num(det)} ${det < 0 ? '<' : '>'} 0`;
  const last = {
    volume: step('volumeRule', det === 0 ? '|det A| = 0' : `|det A| = |${num(det)}| = ${Math.abs(det)}`),
    flat: step('flatRule', det === 0 ? 'det A = 0' : `det A = ${num(det)} ≠ 0`),
    mirror: step('mirrorRule', compared),
  }[question];
  return [...determinantSteps(matrix), last];
}
