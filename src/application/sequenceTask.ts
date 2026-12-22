/**
 * Yzygiderlik tasks (design §4): does it converge, what is the limit, the least n₀ for an ε, is
 * it monotonic. Every sequence comes from a family whose answer is known exactly, so nothing
 * here is concluded from the finitely many terms the picture shows.
 */
export const SEQUENCE_QUESTIONS = ['converges', 'limit', 'n0', 'monotony'] as const;
export type SequenceQuestion = (typeof SEQUENCE_QUESTIONS)[number];

export const VERDICTS = ['converges', 'diverges'] as const;
export type Verdict = (typeof VERDICTS)[number];
export const DIRECTIONS = ['increasing', 'decreasing', 'none'] as const;
export type Direction = (typeof DIRECTIONS)[number];

export type SequenceChoice =
  | { kind: 'verdict'; value: Verdict }
  | { kind: 'direction'; value: Direction }
  /** Exact, as typed: "5/6", "-2". */
  | { kind: 'number'; value: string };

/** A ratio of polynomials: coefficients from the highest power of n down. */
export interface Ratio {
  top: readonly number[];
  bottom: readonly number[];
}

/** Why the answer is so; formulas as typed. */
export type Reason =
  /** Equal degrees: the ratio of the leading coefficients. */
  | ({ kind: 'leading'; limit: string } & Ratio)
  | ({ kind: 'lowerDegree' } & Ratio)
  | ({ kind: 'higherDegree' } & Ratio)
  /** qⁿ with |q| < 1, or |q| > 1. */
  | { kind: 'powerShrinks'; q: string }
  | { kind: 'powerGrows'; q: string }
  /** (−1)ⁿ times something that tends to 0. */
  | { kind: 'signShrinks' }
  /** Terms with even and odd n tend to different numbers. */
  | { kind: 'twoLimits'; even: string; odd: string }
  /** a + k/n. */
  | { kind: 'tail'; tail: string; limit: string }
  | { kind: 'distance'; k: number; epsilon: number; n0: number }
  /** The sign of xₙ₊₁ − xₙ is the same for every n. */
  | { kind: 'difference'; difference: string; direction: 'increasing' | 'decreasing'; of: DifferenceOf }
  /** The difference is negative up to n = `until` and positive after it. */
  | { kind: 'turns'; difference: string; until: number; k: number }
  | { kind: 'alternates' };

/** What the difference is worked out from: (an + b)/(cn + d), or a + k/n. */
export type DifferenceOf = { kind: 'ratio'; a: number; b: number; c: number; d: number } | { kind: 'tail'; k: number };

interface Family {
  /** As typed in the formula field. */
  formula: string;
  /** null for a divergent sequence. */
  limit: string | null;
  reason: Reason;
  /** Terms to draw, where more would flatten the first ones. */
  shown?: number;
}

export interface SequenceTask extends Family {
  question: SequenceQuestion;
  /** The ε of an n₀ task; null in the others. */
  epsilon: number | null;
  options: readonly SequenceChoice[];
  correct: number;
}

type Random = () => number;
const pick = <T>(random: Random, items: readonly T[]): T => items[Math.floor(random() * items.length)] as T;
const between = (random: Random, low: number, high: number) => low + Math.floor(random() * (high - low + 1));
const nonZero = (random: Random, most: number) => between(random, 1, most) * (random() < 0.5 ? 1 : -1);

/** Coefficients from n² down: [1, −6, 0] is "n^2 - 6n". */
export function polynomial(coefficients: readonly number[]): string {
  const names = coefficients.map((_, i) => {
    const power = coefficients.length - 1 - i;
    return power === 0 ? '' : power === 1 ? 'n' : `n^${power}`;
  });
  const text = coefficients
    .map((k, i) => [k, names[i] as string] as const)
    .filter(([k]) => k !== 0)
    .map(([k, name], i) => {
      const size = Math.abs(k) === 1 && name ? '' : String(Math.abs(k));
      return `${k < 0 ? (i === 0 ? '-' : ' - ') : i === 0 ? '' : ' + '}${size}${name}`;
    })
    .join('');
  return text || '0';
}

const bracketed = (text: string) => (text.includes(' ') ? `(${text})` : text);
/** "5/(2n)": without the brackets 5/2n is read as 5/2 times n. */
const under = (text: string) => (/^(\d+|n(\^\d)?)$/.test(text) ? text : `(${text})`);
const ratio = (top: readonly number[], bottom: readonly number[]) => `${bracketed(polynomial(top))}/${under(polynomial(bottom))}`;

const divisor = (a: number, b: number): number => (b === 0 ? Math.abs(a) : divisor(b, a % b));

/** p/q in lowest terms: "5/6", "-2". */
export function fraction(p: number, q: number): string {
  const d = divisor(p, q) * Math.sign(q);
  return q / d === 1 ? String(p / d) : `${p / d}/${q / d}`;
}

/** The denominators have no negative coefficients, so no term is undefined. */
function equalDegrees(random: Random): Family & { top: number[]; bottom: number[] } {
  const degree = between(random, 1, 2);
  const top = [nonZero(random, 6), ...Array.from({ length: degree }, () => between(random, -5, 5))];
  const bottom = [between(random, 1, 6), ...Array.from({ length: degree }, () => between(random, 0, 5))];
  // The whole sequence would be one number: draw again.
  if (top.every((k, i) => k * (bottom[0] as number) === (top[0] as number) * (bottom[i] as number))) return equalDegrees(random);
  const limit = fraction(top[0] as number, bottom[0] as number);
  return { formula: ratio(top, bottom), limit, reason: { kind: 'leading', limit, top, bottom }, top, bottom };
}

function tail(random: Random, k: number): Family {
  const a = between(random, -3, 4);
  const size = `${Math.abs(k)}/n`;
  const formula = a === 0 ? `${k < 0 ? '-' : ''}${size}` : `${a} ${k < 0 ? '-' : '+'} ${size}`;
  return { formula, limit: String(a), reason: { kind: 'tail', tail: size, limit: String(a) } };
}

const CONVERGENT: readonly ((random: Random) => Family)[] = [
  equalDegrees,
  (random) => {
    const top = random() < 0.5 ? [between(random, 1, 5)] : [between(random, 1, 5), between(random, 0, 5)];
    const bottom = top.length === 1 ? [between(random, 1, 3), between(random, 0, 5)] : [between(random, 1, 3), 0, between(random, 0, 5)];
    return { formula: ratio(top, bottom), limit: '0', reason: { kind: 'lowerDegree', top, bottom } };
  },
  (random) => {
    const q = pick(random, ['1/2', '2/3', '3/4', '-1/2', '-2/3', '-3/4']);
    return { formula: `(${q})^n`, limit: '0', reason: { kind: 'powerShrinks', q } };
  },
  (random) => ({
    formula: pick(random, ['(-1)^n / n', '(-1)^n / n^2', '(-1)^n / (n + 1)', '(-1)^n / (2n + 1)']),
    limit: '0',
    reason: { kind: 'signShrinks' },
  }),
];

const DIVERGENT: readonly ((random: Random) => Family)[] = [
  (random) => {
    const top = [nonZero(random, 3), between(random, -4, 4), between(random, 0, 5)];
    const bottom = [between(random, 1, 5), between(random, 1, 5)];
    return { formula: ratio(top, bottom), limit: null, reason: { kind: 'higherDegree', top, bottom } };
  },
  (random) => {
    const q = pick(random, ['3/2', '4/3', '2', '-3/2', '-2']);
    const base = /^\d+$/.test(q) ? q : `(${q})`;
    return { formula: `${base}^n`, limit: null, reason: { kind: 'powerGrows', q }, shown: 12 };
  },
  (random) => {
    const a = between(random, 0, 4);
    const formula = a === 0 ? pick(random, ['(-1)^n', 'cos(n pi)']) : `${a} + (-1)^n`;
    return { formula, limit: null, reason: { kind: 'twoLimits', even: String(a + 1), odd: String(a - 1) } };
  },
  () => ({ formula: '(-1)^n * n/(n + 1)', limit: null, reason: { kind: 'twoLimits', even: '1', odd: '-1' } }),
];

const MONOTONIC: Record<Direction, readonly ((random: Random) => Family)[]> = {
  increasing: [(random) => moebius(random, 1), (random) => moebius(random, 1), (random) => shiftedTail(random, 1)],
  decreasing: [(random) => moebius(random, -1), (random) => moebius(random, -1), (random) => shiftedTail(random, -1)],
  none: [
    (random) => {
      const formula = pick(random, ['(-1)^n / n', '(-1)^n * n', '(-1)^n / (n + 1)']);
      return { formula, limit: formula.includes('*') ? null : '0', reason: { kind: 'alternates' } };
    },
    // It falls, then rises: with 10n the five terms given all fall, and mislead.
    (random) => {
      const k = pick(random, [4, 6, 8, 10]);
      return {
        formula: polynomial([1, -k, 0]),
        limit: null,
        reason: { kind: 'turns', difference: polynomial([2, 1 - k]), until: k / 2 - 1, k },
      };
    },
  ],
};

/** (an + b)/(cn + d): xₙ₊₁ − xₙ = (ad − bc)/((cn + d)(cn + c + d)), so ad − bc decides. */
function moebius(random: Random, sign: 1 | -1): Family {
  const [a, b, c, d] = [between(random, 1, 5), between(random, -4, 5), between(random, 1, 4), between(random, 1, 5)];
  const decides = a * d - b * c;
  if (Math.sign(decides) !== sign) return moebius(random, sign);
  const difference = `${decides}/((${polynomial([c, d])})(${polynomial([c, c + d])}))`;
  const direction = sign > 0 ? 'increasing' : 'decreasing';
  return { formula: ratio([a, b], [c, d]), limit: fraction(a, c), reason: { kind: 'difference', difference, direction, of: { kind: 'ratio', a, b, c, d } } };
}

/** a + k/n falls for k > 0 and rises for k < 0. */
function shiftedTail(random: Random, sign: 1 | -1): Family {
  const k = -sign * between(random, 1, 5);
  const direction = sign > 0 ? 'increasing' : 'decreasing';
  return { ...tail(random, k), reason: { kind: 'difference', difference: `${-k}/(n(n + 1))`, direction, of: { kind: 'tail', k } } };
}

const valueOf = (text: string): number => {
  const [p, q = 1] = text.split('/').map(Number);
  return (p as number) / q;
};

/** The right number among three slips, the likeliest first, in order of size. */
function amongSlips(right: string, slips: readonly string[]) {
  const others = [...new Set(slips)].filter((value) => value !== right).slice(0, 3);
  const values = [right, ...others].sort((p, r) => valueOf(p) - valueOf(r));
  return { options: values.map((value): SequenceChoice => ({ kind: 'number', value })), correct: values.indexOf(right) };
}

function limitTask(random: Random): Omit<SequenceTask, 'question'> {
  if (random() < 0.35) {
    const k = nonZero(random, 5);
    const family = tail(random, k);
    const a = Number(family.limit);
    // The first term, the numerator, the sign turned.
    return { ...family, epsilon: null, ...amongSlips(String(a), [a + k, k, 0, -a, a + 1, a - 1, a + 2].map(String)) };
  }
  const { top, bottom, ...family } = equalDegrees(random);
  const [p, q] = [top[0] as number, bottom[0] as number];
  const [lastTop, lastBottom] = [top.at(-1) as number, bottom.at(-1) as number];
  // The ratio of the last coefficients, the ratio upside down, "the greater power wins", its sign turned, one off.
  const slips = [...(lastBottom ? [fraction(lastTop, lastBottom)] : []), fraction(q, p), '0', '1', fraction(-p, q), fraction(p + q, q), fraction(p - q, q)];
  return { ...family, epsilon: null, ...amongSlips(fraction(p, q), slips) };
}

/** Pairs of ε and the largest |k| whose n₀ = |k|/ε still fits in the picture. */
const NEIGHBOURHOODS = [
  { epsilon: 0.5, inverse: 2, most: 5 },
  { epsilon: 0.1, inverse: 10, most: 5 },
  { epsilon: 0.05, inverse: 20, most: 5 },
  { epsilon: 0.01, inverse: 100, most: 1 },
] as const;

function n0Task(random: Random): Omit<SequenceTask, 'question'> {
  const { epsilon, inverse, most } = pick(random, NEIGHBOURHOODS);
  const k = nonZero(random, most);
  const size = Math.abs(k);
  const n0 = size * inverse;
  // One less leaves out that |xₙ − a| = ε at n₀ itself; the others forget k or slip a zero.
  const slips = [n0 - 1, inverse, n0 * 10, n0 * 2, n0 + inverse].map(String);
  return { ...tail(random, k), reason: { kind: 'distance', k: size, epsilon, n0 }, epsilon, ...amongSlips(String(n0), slips) };
}

export function newSequenceTask(random: Random, question: SequenceQuestion = pick(random, SEQUENCE_QUESTIONS)): SequenceTask {
  switch (question) {
    case 'converges': {
      const verdict = pick(random, VERDICTS);
      const family = pick(random, verdict === 'converges' ? CONVERGENT : DIVERGENT)(random);
      const { formula, limit, reason, shown } = family;
      return {
        question,
        formula,
        limit,
        reason,
        ...(shown === undefined ? {} : { shown }),
        epsilon: null,
        options: VERDICTS.map((value) => ({ kind: 'verdict', value })),
        correct: VERDICTS.indexOf(verdict),
      };
    }
    case 'limit':
      return { question, ...limitTask(random) };
    case 'n0':
      return { question, ...n0Task(random) };
    case 'monotony': {
      const direction = pick(random, DIRECTIONS);
      return {
        question,
        ...pick(random, MONOTONIC[direction])(random),
        epsilon: null,
        options: DIRECTIONS.map((value) => ({ kind: 'direction', value })),
        correct: DIRECTIONS.indexOf(direction),
      };
    }
  }
}

export const checkSequenceGuess = (task: SequenceTask, option: number): boolean => option === task.correct;
