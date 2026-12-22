import { shapeOf, slopeXAt, slopeYAt, type Quadratic, type SurfaceTask } from '../surfaceTask';
import { factor, num, step, sum, type Step } from './step';

/** The partial derivative term by term, then with the numbers of A put in. */
function slopeSteps({ a, b, c, d, e }: Quadratic, x0: number, y0: number, by: 'x' | 'y', asksSign: boolean): Step[] {
  const along = by === 'x';
  const other = along ? 'y' : 'x';
  // Each term of f with its derivative: [coefficient, name] → [coefficient, name].
  const table: [number, string, number, string][] = [
    [a, 'x²', along ? 2 * a : 0, 'x'],
    [b, 'y²', along ? 0 : 2 * b, 'y'],
    [c, 'xy', c, other],
    [d, 'x', along ? d : 0, ''],
    [e, 'y', along ? 0 : e, ''],
  ];
  const used = table.filter(([k]) => k !== 0);
  const derivative = sum(used.map(([, , k, name]) => [k, name]));
  const [square, cross, constant] = along ? [2 * a, c, d] : [2 * b, c, e];
  const [own, held] = along ? [x0, y0] : [y0, x0];
  const products = [
    ...(square !== 0 ? [[square, own] as const] : []),
    ...(cross !== 0 ? [[cross, held] as const] : []),
  ].map(([k, at], i) => (i === 0 ? `${num(k)}·${factor(at)}` : `${k < 0 ? '− ' : '+ '}${Math.abs(k)}·${factor(at)}`));
  if (constant !== 0) products.push(products.length === 0 ? num(constant) : `${constant < 0 ? '− ' : '+ '}${Math.abs(constant)}`);
  const value = along ? slopeXAt({ a, b, c, d, e }, x0, y0) : slopeYAt({ a, b, c, d, e }, x0, y0);
  const put = products.join(' ');
  const total = put === num(value) || put === '' ? num(value) : `${put} = ${num(value)}`;
  return [
    step(
      along ? 'termsX' : 'termsY',
      used.map(([k, name, after, left]) => `(${sum([[k, name]])})′ = ${sum([[after, left]])}`).join(';  '),
      `f′${by} = ${derivative}`,
    ),
    step('putPoint', `f′${by}(${num(x0)}; ${num(y0)}) = ${total}`),
    ...(asksSign ? [step('signRule', value === 0 ? `f′${by} = 0` : `f′${by} = ${num(value)} ${value < 0 ? '<' : '>'} 0`)] : []),
  ];
}

/** C divided by a coefficient: C/2, −C/3, C. */
const over = (k: number) => `${k < 0 ? '−' : ''}C${Math.abs(k) === 1 ? '' : `/${Math.abs(k)}`}`;
/** "x²/(C/2)": the square over what stands under it. */
const share = (name: string, k: number) => `${name}/${Math.abs(k) === 1 && k > 0 ? 'C' : `(${over(k)})`}`;

function levelSteps(q: Quadratic): Step[] {
  const { a, b, c, d, e } = q;
  const equation = `${sum([[a, 'x²'], [b, 'y²'], [c, 'xy'], [d, 'x'], [e, 'y']])} = C`;
  const start = step('levelEquation', equation);
  switch (shapeOf(q)) {
    case 'lines': {
      const right = e > 0 ? `C${d < 0 ? ' + ' : ' − '}${sum([[Math.abs(d), 'x']])}` : `${sum([[d, 'x']])} − C`;
      return [start, step('line', `y = ${Math.abs(e) === 1 ? right : `(${right})/${Math.abs(e)}`}`)];
    }
    case 'circles':
      return [start, step('circle', `x² + y² = ${over(a)}`)];
    case 'ellipses':
      return [start, step('ellipse', `${share('x²', a)} + ${share('y²', b)} = 1`)];
    default:
      if (c !== 0) return [start, step('hyperbola', `y = ${over(c)}${Math.abs(c) === 1 ? '/x' : ' · 1/x'}`)];
      return [start, step('hyperbola', a > 0 ? `${share('x²', a)} − ${share('y²', -b)} = 1` : `${share('y²', b)} − ${share('x²', -a)} = 1`)];
  }
}

/** How the task's answer is worked out by hand. */
export function surfaceSolution({ question, quadratic, point: { x0, y0 } }: SurfaceTask): Step[] {
  if (question === 'level') return levelSteps(quadratic);
  return slopeSteps(quadratic, x0, y0, question === 'signY' ? 'y' : 'x', question !== 'slopeX');
}
