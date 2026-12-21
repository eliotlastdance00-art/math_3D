/**
 * Yzygiderlik tasks (design §4): does the sequence converge, what is its limit, the least n₀
 * for an ε, and is it monotone. Every sequence is built from small whole numbers, so each answer
 * is worked out exactly here, from the book's rules [Gurbanmämmedow et al., Ýokary matematika I,
 * 2010, § 2.1], and never read off the computed terms.
 */
export const SEQUENCE_QUESTIONS = ['converges', 'limit', 'n0', 'monotony'] as const;
export type SequenceQuestion = (typeof SEQUENCE_QUESTIONS)[number];

export const VERDICTS = ['converging', 'diverging'] as const;
export type Verdict = (typeof VERDICTS)[number];
export const TRENDS = ['increasing', 'decreasing', 'none'] as const;
export type Trend = (typeof TRENDS)[number];
/** The book's ε for n₀ [§ 2.1, 1-nji mysal]. */
export const TASK_EPSILONS = [0.1, 0.01] as const;

/** p/q in lowest terms, q > 0. */
export interface Fraction {
  p: number;
  q: number;
}

export type SequenceChoice =
  | { kind: 'verdict'; value: Verdict }
  | { kind: 'trend'; value: Trend }
  | { kind: 'fraction'; value: Fraction }
  | { kind: 'whole'; value: number };

/**
 * Why the answer is so, in the book's words; the page writes it out after the guess.
 * `lead` is the ratio of the leading coefficients, `q` the ratio of a geometric sequence.
 */
export type Reason =
  | { kind: 'lower' }
  | { kind: 'equal'; lead: Fraction }
  | { kind: 'higher' }
  | { kind: 'shrinking'; q: Fraction }
  | { kind: 'growing'; q: Fraction }
  | { kind: 'signOverN' }
  | { kind: 'jumps' }
  | { kind: 'tail'; a: number; k: number }
  | { kind: 'step'; k: number }
  | { kind: 'n0'; k: number; epsilon: number; n0: number };

export interface SequenceTask {
  question: SequenceQuestion;
  /** As typed in the formula field, with the one letter n. */
  formula: string;
  /** The limit, or null for a diverging sequence. */
  limit: Fraction | null;
  /** The ε the question is about, or the one the answer is shown with. */
  epsilon: number;
  options: readonly SequenceChoice[];
  correct: number;
  reason: Reason;
}

type Random = () => number;

const pick = <T>(random: Random, items: readonly T[]): T => items[Math.floor(random() * items.length)] as T;
const between = (random: Random, low: number, high: number) => low + Math.floor(random() * (high - low + 1));
const flip = (random: Random) => (random() < 0.5 ? 1 : -1);

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
export function fraction(p: number, q: number): Fraction {
  if (q === 0) throw new RangeError('no fraction with denominator 0');
  const d = gcd(p, q) * Math.sign(q);
  // + 0 turns −0 into 0.
  return { p: p / d + 0, q: q / d };
}
export const valueOf = ({ p, q }: Fraction) => p / q;
const same = (a: Fraction, b: Fraction) => a.p === b.p && a.q === b.q;

/** "5/6", "-2", as the formula field reads it. */
export const fractionText = ({ p, q }: Fraction): string => (q === 1 ? String(p) : `${p}/${q}`);

/** A polynomial in n from the highest power down: [3, -2, 1] is "3n^2 - 2n + 1". */
export function polynomialText(coefficients: readonly number[]): string {
  const degree = coefficients.length - 1;
  const text = coefficients
    .map((k, i) => [k, degree - i] as const)
    .filter(([k]) => k !== 0)
    .map(([k, power], i) => {
      const name = power === 0 ? '' : power === 1 ? 'n' : `n^${power}`;
      const size = Math.abs(k) === 1 && name !== '' ? '' : String(Math.abs(k));
      const sign = k < 0 ? (i === 0 ? '-' : ' - ') : i === 0 ? '' : ' + ';
      return `${sign}${size}${name}`;
    })
    .join('');
  return text || '0';
}

interface Sequence {
  formula: string;
  limit: Fraction | null;
  /** For n ≥ 1; null where no task asks it. */
  trend: Trend | null;
  reason: Reason;
}

/**
 * p(n)/q(n) with whole coefficients. The denominator's are all positive, so it is never 0
 * for n ≥ 1; the numerator's leading one may be negative.
 */
function ratio(random: Random, top: 1 | 2, bottom: 1 | 2): Sequence & { coefficients: { top: number[]; bottom: number[] } } {
  // Small numbers: the terms then come within ε = 0,1 of the limit by n = 200 or so, in sight.
  const lead = () => between(random, 1, 4);
  const rest = () => between(random, -4, 4);
  const upper = [lead() * flip(random), ...Array.from({ length: top }, rest)];
  const lower = [lead(), ...Array.from({ length: bottom }, () => between(random, 1, 4))];
  // Equal degrees: xₙ − a ≈ (b·d − a·e)/(d²·n) for leading a, d and next b, e. Kept small, so
  // the terms are within ε = 0,1 by n₀ ≈ 120 or sooner and n₀ is in the picture.
  const [a = 1, b = 0] = upper;
  const [d = 1, e = 0] = lower;
  if (top === bottom && Math.abs(b * d - a * e) > 12 * d * d) return ratio(random, top, bottom);
  const formula = `(${polynomialText(upper)})/(${polynomialText(lower)})`;
  const coefficients = { top: upper, bottom: lower };
  if (top < bottom) return { formula, limit: fraction(0, 1), trend: null, reason: { kind: 'lower' }, coefficients };
  if (top > bottom) return { formula, limit: null, trend: null, reason: { kind: 'higher' }, coefficients };
  const leading = fraction(upper[0] ?? 0, lower[0] ?? 1);
  return { formula, limit: leading, trend: null, reason: { kind: 'equal', lead: leading }, coefficients };
}

/** qⁿ for a ratio q other than 0, 1 and −1. */
function geometric(q: Fraction): Sequence {
  const base = q.q === 1 ? String(q.p) : `${q.p}/${q.q}`;
  const formula = q.q === 1 && q.p > 0 ? `${base}^n` : `(${base})^n`;
  const shrinks = Math.abs(q.p) < q.q;
  const trend: Trend = q.p < 0 ? 'none' : shrinks ? 'decreasing' : 'increasing';
  return shrinks
    ? { formula, limit: fraction(0, 1), trend, reason: { kind: 'shrinking', q } }
    : { formula, limit: null, trend, reason: { kind: 'growing', q } };
}
/** Ratios whose powers stay finite for n ≤ 1000, the terms the page checks. */
const SHRINKING = [fraction(1, 2), fraction(2, 3), fraction(3, 4), fraction(-1, 2), fraction(-2, 3)];
const GROWING = [fraction(2, 1), fraction(3, 2), fraction(-2, 1), fraction(-3, 2)];

/** k·(−1)ⁿ/n: a bounded factor times an infinitely small one tends to 0 (§ 2.3). */
function signOverN(random: Random): Sequence {
  const k = between(random, 1, 3);
  return { formula: k === 1 ? '(-1)^n / n' : `${k}(-1)^n / n`, limit: fraction(0, 1), trend: 'none', reason: { kind: 'signOverN' } };
}

/** Two values taken in turn: no number has all but finitely many terms near it. */
function jumps(random: Random): Sequence {
  const formula = pick(random, ['(-1)^n', 'cos(n pi)', '1 + (-1)^n', '2(-1)^n']);
  return { formula, limit: null, trend: 'none', reason: { kind: 'jumps' } };
}

/** a + k/n: k/n tends to 0, so the limit is a; it decreases for k > 0 and increases for k < 0. */
function tail(random: Random, a = between(random, -2, 3), k = between(random, 1, 4) * flip(random)): Sequence & { a: number; k: number } {
  const part = `${Math.abs(k)}/n`;
  const formula = a === 0 ? `${k < 0 ? '-' : ''}${part}` : `${a} ${k < 0 ? '-' : '+'} ${part}`;
  return { formula, a, k, limit: fraction(a, 1), trend: k > 0 ? 'decreasing' : 'increasing', reason: { kind: 'tail', a, k } };
}

/** kn + b: each term k more than the one before. */
function step(random: Random): Sequence {
  const k = between(random, 1, 3) * flip(random);
  const b = between(random, -5, 5);
  return { formula: polynomialText([k, b]), limit: null, trend: k > 0 ? 'increasing' : 'decreasing', reason: { kind: 'step', k } };
}

function convergesSequence(random: Random, verdict: Verdict): Sequence {
  if (verdict === 'converging') {
    switch (pick(random, ['lower', 'equal', 'shrinking', 'signOverN'] as const)) {
      case 'lower':
        return ratio(random, 1, 2);
      case 'equal': {
        const degree = pick(random, [1, 2] as const);
        return ratio(random, degree, degree);
      }
      case 'shrinking':
        return geometric(pick(random, SHRINKING));
      case 'signOverN':
        return signOverN(random);
    }
  }
  switch (pick(random, ['higher', 'growing', 'jumps', 'step'] as const)) {
    case 'higher':
      return ratio(random, 2, 1);
    case 'growing':
      return geometric(pick(random, GROWING));
    case 'jumps':
      return jumps(random);
    case 'step':
      return step(random);
  }
}

function trendSequence(random: Random, trend: Trend): Sequence {
  if (trend === 'none') {
    return pick(random, [() => signOverN(random), () => jumps(random), () => geometric(pick(random, [fraction(-1, 2), fraction(-2, 1)]))])();
  }
  const up = trend === 'increasing';
  const kind = pick(random, ['tail', 'step', 'geometric'] as const);
  if (kind === 'tail') return tail(random, undefined, between(random, 1, 4) * (up ? -1 : 1));
  if (kind === 'geometric') return geometric(pick(random, up ? [fraction(2, 1), fraction(3, 2)] : [fraction(1, 2), fraction(2, 3), fraction(3, 4)]));
  let made = step(random);
  while (made.trend !== trend) made = step(random);
  return made;
}

/**
 * The right limit among the usual slips: the ratio of the free terms, of the next coefficients,
 * the leading ratio turned over, 0 and 1.
 */
function limitOptions(right: Fraction, slips: readonly (Fraction | null)[]): { options: SequenceChoice[]; correct: number } {
  const others: Fraction[] = [];
  for (const slip of [...slips, fraction(0, 1), fraction(1, 1), fraction(-1, 1), fraction(2, 1)]) {
    if (slip && !same(slip, right) && !others.some((o) => same(o, slip))) others.push(slip);
  }
  const values = [right, ...others.slice(0, 3)].sort((a, b) => valueOf(a) - valueOf(b));
  return { options: values.map((value) => ({ kind: 'fraction', value })), correct: values.findIndex((v) => same(v, right)) };
}

function limitTask(random: Random): SequenceTask {
  const epsilon = 0.1;
  if (random() < 0.35) {
    const made = tail(random);
    const right = fraction(made.a, 1);
    return {
      question: 'limit',
      formula: made.formula,
      limit: right,
      epsilon,
      ...limitOptions(right, [fraction(made.a + made.k, 1), fraction(made.k, 1)]),
      reason: made.reason,
    };
  }
  // The book's 2-nji mysal: degrees equal, the leading coefficients give the limit.
  const degree = pick(random, [1, 2] as const);
  const made = ratio(random, degree, degree);
  const { top: p, bottom: q } = made.coefficients;
  const right = fraction(p[0] ?? 0, q[0] ?? 1);
  const at = (list: readonly number[], i: number) => list[i] ?? 0;
  const freeTop = at(p, p.length - 1);
  const freeBottom = at(q, q.length - 1);
  const slips = [
    freeBottom === 0 ? null : fraction(freeTop, freeBottom),
    at(q, 1) === 0 ? null : fraction(at(p, 1), at(q, 1)),
    at(p, 0) === 0 ? null : fraction(at(q, 0), at(p, 0)),
  ];
  return {
    question: 'limit',
    formula: made.formula,
    limit: right,
    epsilon,
    ...limitOptions(right, slips),
    reason: { kind: 'equal', lead: right },
  };
}

/**
 * xₙ = a + k/n: |xₙ − a| = |k|/n < ε exactly when n > |k|/ε, so the least n₀ is ⌊|k|/ε⌋
 * (1-nji mysal: k = 1, ε = 0,1 gives 10).
 */
function n0Task(random: Random): SequenceTask {
  const epsilon = pick(random, TASK_EPSILONS);
  // n₀ must be in the picture, which shows up to 200 terms: |k| ≤ 4 for ε = 0,1 and 1 for 0,01.
  const made = tail(random, undefined, between(random, 1, epsilon === 0.1 ? 4 : 1) * flip(random));
  const right = Math.floor(Math.abs(made.k) / epsilon + 1e-9);
  const slips = [right + 1, right - 1, Math.round(1 / epsilon), right * 10, right / 10];
  const others = [...new Set(slips.filter((v) => Number.isInteger(v) && v > 0 && v !== right))].slice(0, 3);
  const values = [right, ...others].sort((a, b) => a - b);
  return {
    question: 'n0',
    formula: made.formula,
    limit: made.limit,
    epsilon,
    options: values.map((value) => ({ kind: 'whole', value })),
    correct: values.indexOf(right),
    reason: { kind: 'n0', k: made.k, epsilon, n0: right },
  };
}

export function newSequenceTask(random: Random, question: SequenceQuestion = pick(random, SEQUENCE_QUESTIONS)): SequenceTask {
  switch (question) {
    case 'converges': {
      const verdict = pick(random, VERDICTS);
      const made = convergesSequence(random, verdict);
      return {
        question,
        formula: made.formula,
        limit: made.limit,
        epsilon: 0.1,
        options: VERDICTS.map((value) => ({ kind: 'verdict', value })),
        correct: VERDICTS.indexOf(verdict),
        reason: made.reason,
      };
    }
    case 'limit':
      return limitTask(random);
    case 'n0':
      return n0Task(random);
    case 'monotony': {
      const trend = pick(random, TRENDS);
      const made = trendSequence(random, trend);
      return {
        question,
        formula: made.formula,
        limit: made.limit,
        epsilon: 0.1,
        options: TRENDS.map((value) => ({ kind: 'trend', value })),
        correct: TRENDS.indexOf(trend),
        reason: made.reason,
      };
    }
  }
}

export const checkSequenceGuess = (task: SequenceTask, option: number): boolean => option === task.correct;
