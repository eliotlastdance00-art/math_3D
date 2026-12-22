import type { Ratio, Reason, SequenceTask } from '../sequenceTask';
import { bracketed, num, step, sum, type Step } from './step';

/** n to a power as a name: '', 'n', 'n²'. */
const power = (k: number) => (k === 0 ? '' : k === 1 ? 'n' : 'n²');
const degree = (coefficients: readonly number[]) => coefficients.length - 1;

/** Each term divided by n^by: 3n² − 2n + 5 by n² is 3 − 2/n + 5/n². */
const divided = (coefficients: readonly number[], by: number) =>
  sum(coefficients.map((k, i) => {
    const left = degree(coefficients) - i - by;
    return [k, left >= 0 ? power(left) : `/${power(-left)}`] as const;
  }));
/** The same once every term with n below has gone to 0. */
const limitOf = (coefficients: readonly number[], by: number) =>
  sum(coefficients.map((k, i) => [degree(coefficients) - i === by ? k : 0, ''] as const));

const quotient = (top: string, bottom: string) => (bottom === '1' ? top : `${top.includes('/') ? `(${top})` : bracketed(top)}/${bracketed(bottom)}`);

/** The usual way: divide above and below by the highest power of the denominator. */
function ratioSteps({ top, bottom }: Ratio, limit: string | null): Step[] {
  const by = degree(bottom);
  const first = step('divideTop', `xₙ = ${quotient(divided(top, by), divided(bottom, by))}`);
  if (limit === null) return [first, step('topGrows', `${divided(top, by)} → ${(top[0] as number) > 0 ? '+∞' : '−∞'}`, `${divided(bottom, by)} → ${limitOf(bottom, by)}`)];
  const [above, below] = [limitOf(top, by), limitOf(bottom, by)];
  const shown = quotient(above, below);
  return [first, step('vanish', shown === limit ? `lim xₙ = ${limit}` : `lim xₙ = ${shown} = ${limit}`)];
}

const divisor = (a: number, b: number): number => (b === 0 ? a : divisor(b, a % b));
const fraction = (p: number, q: number) => {
  const d = divisor(Math.abs(p), q);
  return q / d === 1 ? num(p / d) : `${num(p / d)}/${q / d}`;
};

/** |q|ⁿ against 1 + nh by Bernoulli's inequality, so nothing is taken on trust. */
function powerSteps(q: string, isSmall: boolean): Step[] {
  const [p = 1, r = 1] = q.replace('-', '').split('/').map(Number);
  // 1/|q| = 1 + h for a small q, |q| = 1 + h for a large one.
  const h = isSmall ? fraction(r - p, p) : fraction(p - r, r);
  const size = r === 1 ? String(p) : `${p}/${r}`;
  const start = `(1 + ${h})ⁿ ≥ 1 + ${h === '1' ? 'n' : h.includes('/') ? `(${h})n` : `${h}n`}`;
  const bound = start.split(' ≥ ')[1] as string;
  return isSmall
    ? [step('bernoulli', `1/|q| = ${fraction(r, p)} = 1 + ${h}`, start), step('shrinks', `|xₙ| = (${size})ⁿ ≤ 1/(${bound}) → 0`)]
    : [step('bernoulli', `|q| = ${size} = 1 + ${h}`, start), step('grows', `|xₙ| ≥ ${bound} → +∞`)];
}

/** "n ≤ …" families with (−1)ⁿ, each with its size and its first terms. */
const ALTERNATING: Record<string, { size: string; at: (n: number) => [number, number] }> = {
  '(-1)^n / n': { size: '1/n', at: (n) => [1, n] },
  '(-1)^n / n^2': { size: '1/n²', at: (n) => [1, n * n] },
  '(-1)^n / (n + 1)': { size: '1/(n + 1)', at: (n) => [1, n + 1] },
  '(-1)^n / (2n + 1)': { size: '1/(2n + 1)', at: (n) => [1, 2 * n + 1] },
  '(-1)^n * n': { size: 'n', at: (n) => [n, 1] },
};
function alternating(formula: string) {
  const found = ALTERNATING[formula];
  if (!found) throw new Error(`no such alternating sequence: ${formula}`);
  return found;
}

function differenceSteps(reason: Extract<Reason, { kind: 'difference' }>): Step[] {
  const { of, difference } = reason;
  const result = difference.replace(/-/g, '−');
  const sign = step('differenceSign', `xₙ₊₁ − xₙ = ${result} ${reason.direction === 'increasing' ? '>' : '<'} 0`);
  if (of.kind === 'tail') {
    const [now, next] = [sum([[of.k, '/n']]), sum([[of.k, '/(n + 1)']])];
    return [
      step('nextTerm', `xₙ₊₁ = a ${of.k < 0 ? '− ' : '+ '}${Math.abs(of.k)}/(n + 1)`),
      step('subtract', `xₙ₊₁ − xₙ = ${next} ${of.k < 0 ? '+' : '−'} ${now.replace('−', '')} = ${result}`),
      sign,
    ];
  }
  const { a, b, c, d } = of;
  const line = (k: number, free: number) => sum([[k, 'n'], [free, '']]);
  const [now, below] = [line(a, b), line(c, d)];
  const [next, nextBelow] = [line(a, a + b), line(c, c + d)];
  // Each in brackets, so that two of them side by side are a product.
  const product = (p: string, q: string) => `(${p})(${q})`;
  return [
    step('nextTerm', `xₙ₊₁ = ${bracketed(next)}/(${nextBelow})`),
    step('subtract', `xₙ₊₁ − xₙ = [${product(next, below)} − ${product(now, nextBelow)}]/[${product(below, nextBelow)}]`, `${product(next, below)} − ${product(now, nextBelow)} = ${num(a * d - b * c)}`),
    sign,
  ];
}

/** How the task's answer is worked out by hand. */
export function sequenceSolution({ reason, formula, limit, epsilon }: SequenceTask): Step[] {
  switch (reason.kind) {
    case 'leading':
      return ratioSteps(reason, reason.limit.replace('-', '−'));
    case 'lowerDegree':
      return ratioSteps(reason, '0');
    case 'higherDegree':
      return ratioSteps(reason, null);
    case 'powerShrinks':
    case 'powerGrows':
      return powerSteps(reason.q, reason.kind === 'powerShrinks');
    case 'signShrinks': {
      const { size } = alternating(formula);
      return [step('squeeze', `−${size} ≤ xₙ ≤ ${size}`), step('shrinks', `|xₙ| = ${size} → 0`)];
    }
    case 'twoLimits': {
      const [even, odd] = [num(Number(reason.even)), num(Number(reason.odd))];
      const isExact = !formula.includes('*');
      return [
        step('evenOdd', isExact ? `n = 2k: xₙ = ${even}` : `n = 2k: xₙ = n/(n + 1) → ${even}`, isExact ? `n = 2k − 1: xₙ = ${odd}` : `n = 2k − 1: xₙ = −n/(n + 1) → ${odd}`),
        step('twoLimits', `${even} ≠ ${odd}`),
      ];
    }
    case 'tail': {
      const a = num(Number(reason.limit));
      return [step('distance', `|xₙ − ${a.startsWith('−') ? `(${a})` : a}| = ${reason.tail} → 0`), step('addTail', `lim xₙ = ${a}`)];
    }
    case 'distance': {
      const { k, n0 } = reason;
      const a = Number(limit);
      return [
        step('distance', `|xₙ − ${a < 0 ? `(${num(a)})` : a}| = ${k}/n`),
        step('solveInequality', `${k}/n < ${epsilon}`, `n > ${k}/${epsilon} = ${n0}`),
        step('atEdge', `n = ${n0}: ${k}/${n0} = ${epsilon}`, `n = ${n0 + 1}: ${k}/${n0 + 1} < ${epsilon}`),
      ];
    }
    case 'difference':
      return differenceSteps(reason);
    case 'turns': {
      const { k, until, difference } = reason;
      return [
        step('nextTerm', `xₙ₊₁ = (n + 1)² − ${k}(n + 1)`),
        step('subtract', `xₙ₊₁ − xₙ = (n + 1)² − ${k}(n + 1) − n² + ${k}n = ${difference.replace(/-/g, '−')}`),
        step('whereSign', `n ≤ ${until}: xₙ₊₁ − xₙ < 0`, `n ≥ ${until + 1}: xₙ₊₁ − xₙ > 0`),
      ];
    }
    case 'alternates': {
      const { at } = alternating(formula);
      const terms = [1, 2, 3].map((n) => fraction((n % 2 ? -1 : 1) * at(n)[0], at(n)[1]));
      return [step('firstTerms', terms.map((value, i) => `x${'₁₂₃'[i]} = ${value}`).join(';  ')), step('upAndDown', 'x₁ < x₂,  x₂ > x₃')];
    }
  }
}
