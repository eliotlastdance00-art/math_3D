import type { TangentPlane } from '../../application/surfaceSheet';

type Show = (value: number) => string;
const MINUS = '−';

/** The typed formula as written on paper: x^2 as x², - as −, sqrt as √. */
export function prettyFormula(text: string): string {
  return text
    .replace(/\^2(?![\d.])/g, '²')
    .replace(/\^3(?![\d.])/g, '³')
    .replace(/\^n(?!\w)/g, 'ⁿ')
    .replace(/(\w) pi\b/g, '$1π')
    .replace(/\bpi\b/g, 'π')
    .replace(/\*/g, '·')
    .replace(/sqrt/g, '√')
    .replace(/-/g, MINUS);
}

/** "x − 3", "y + 2", or "x" for a shift by 0. */
const shifted = (name: string, by: number, show: Show) =>
  by === 0 ? name : `${name} ${by > 0 ? MINUS : '+'} ${show(Math.abs(by))}`;

/** Terms joined with their signs: [[6, '(x − 3)'], [−4, 'y']] gives "6(x − 3) − 4y"; nothing gives "0". */
function sum(terms: [number, string][], show: Show): string {
  const text = terms
    .filter(([k]) => k !== 0)
    .map(([k, name], i) => {
      const size = Math.abs(k) === 1 && name ? '' : show(Math.abs(k));
      const sign = k < 0 ? (i === 0 ? MINUS : ` ${MINUS} `) : i === 0 ? '' : ' + ';
      return `${sign}${size}${name}`;
    })
    .join('');
  return text || '0';
}

/**
 * The tangent plane twice, as in the book: through the point, "z − 5 = 6(x − 3) + 4(y + 2)",
 * and solved for z, "z = 6x + 4y − 5". `is` is "=" or "≈".
 */
export function planeEquations(plane: TangentPlane, is: string, show: Show): [string, string] {
  const { x0, y0, z0, fx, fy } = plane;
  const bracket = (name: string, by: number) => (by === 0 ? name : `(${shifted(name, by, show)})`);
  const through = `${shifted('z', z0, show)} ${is} ${sum([[fx, bracket('x', x0)], [fy, bracket('y', y0)]], show)}`;
  const free = Math.round((z0 - fx * x0 - fy * y0) * 1000) / 1000;
  const solved = `z ${is} ${sum([[fx, 'x'], [fy, 'y'], [free, '']], show)}`;
  return [through, solved];
}
