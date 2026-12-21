/**
 * Ähtimallyk tasks (design §4): which sum comes up more often, how many outcomes an event has,
 * its probability, and "at least one". Every answer is counted from the outcomes themselves.
 */
import { happens, outcomes, probability, type Outcome } from '../domain/probability';
import { eventOf, sumsFor, VALUES, type Count, type EventKind, type Thing } from './chanceEvents';

export const CHANCE_QUESTIONS = ['likelier', 'count', 'value', 'atLeast'] as const;
export type ChanceQuestion = (typeof CHANCE_QUESTIONS)[number];

/** In lowest terms. */
export interface Fraction {
  p: number;
  q: number;
}

export type ChanceChoice = { kind: 'number'; value: number } | ({ kind: 'fraction' } & Fraction) | { kind: 'equal' };

/** What is thrown and the event asked about. */
export interface Setup {
  thing: Thing;
  count: Count;
  kind: EventKind;
  /** Used by a sum only. */
  sum: number;
}

export interface ChanceTask extends Setup {
  question: ChanceQuestion;
  /** The two sums compared, smaller first; null in the other questions. `sum` is the likelier one. */
  compared: readonly [number, number] | null;
  options: readonly ChanceChoice[];
  correct: number;
}

type Random = () => number;
const pick = <T>(random: Random, items: readonly T[]): T => items[Math.floor(random() * items.length)] as T;

export function reduced(p: number, q: number): Fraction {
  let [a, b] = [p, q];
  while (b !== 0) [a, b] = [b, a % b];
  return { p: p / a, q: q / a };
}

const allOf = ({ thing, count }: Setup) => outcomes(VALUES[thing], Number(count));
const insideOf = (setup: Setup) => {
  const event = eventOf(setup.thing, setup.kind, setup.sum);
  return allOf(setup).filter((outcome) => happens(event, outcome));
};
const chanceOf = (setup: Setup) => probability(eventOf(setup.thing, setup.kind, setup.sum), allOf(setup));

/** The outcome with the order forgotten: the usual slip, (1; 2) and (2; 1) taken for one. */
const unordered = (outcome: Outcome) => [...outcome].sort((a, b) => a - b).join();
const withoutOrder = (all: readonly Outcome[]) => new Set(all.map(unordered)).size;

export interface Orders {
  /** How many choices of numbers … */
  choices: number;
  /** … come up in this many orders each. */
  orders: number;
}

/** The outcomes with a sum by the number of orders: for 9 on three dice 3 · 6 + 2 · 3 + 1 · 1 = 25. */
export function ordersOf(setup: Setup): Orders[] {
  const sizes = new Map<string, number>();
  for (const outcome of insideOf(setup)) sizes.set(unordered(outcome), (sizes.get(unordered(outcome)) ?? 0) + 1);
  const all = [...sizes.values()];
  return [...new Set(all)].sort((a, b) => b - a).map((orders) => ({ choices: all.filter((size) => size === orders).length, orders }));
}

/** Few enough outcomes to be found and counted in the picture. */
const MOST_COUNTED = 10;

/** One die or coin asks nothing: these are for two and three. */
const EVENTS: readonly Setup[] = (['die', 'coin'] as const).flatMap((thing) =>
  (['2', '3'] as const).flatMap((count): Setup[] => {
    const { min, max } = sumsFor(thing, count);
    const sums = Array.from({ length: max - min + 1 }, (_, i): Setup => ({ thing, count, kind: 'sum', sum: min + i }));
    const others: Setup[] = thing === 'die' ? [{ thing, count, kind: 'same', sum: 0 }, { thing, count, kind: 'even', sum: 0 }] : [{ thing, count, kind: 'same', sum: 0 }];
    return [...sums.filter((setup) => { const { m } = chanceOf(setup); return m > 1 && m <= MOST_COUNTED; }), ...others];
  }),
);

/** The right number and the first three slips that differ from it, from small to large. */
function numberOptions(right: number, slips: readonly number[]) {
  const others = [...new Set(slips)].filter((value) => value !== right && value > 0).slice(0, 3);
  const values = [right, ...others].sort((a, b) => a - b);
  return { options: values.map((value): ChanceChoice => ({ kind: 'number', value })), correct: values.indexOf(right) };
}

/** The same for fractions p/q, compared by value: 1/6 and 6/36 are one option. */
function fractionOptions(right: readonly [number, number], slips: readonly (readonly [number, number])[]) {
  const key = ({ p, q }: Fraction) => `${p}/${q}`;
  const answer = reduced(...right);
  const others = new Map(slips.filter(([p, q]) => p > 0 && p <= q).map(([p, q]) => [key(reduced(p, q)), reduced(p, q)]));
  others.delete(key(answer));
  const all = [answer, ...[...others.values()].slice(0, 3)].sort((a, b) => a.p / a.q - b.p / b.q);
  return { options: all.map((value): ChanceChoice => ({ kind: 'fraction', ...value })), correct: all.indexOf(answer) };
}

export function compareTask(count: Count, one: number, other: number): ChanceTask {
  const compared: [number, number] = [Math.min(one, other), Math.max(one, other)];
  const setup = (sum: number): Setup => ({ thing: 'die', count, kind: 'sum', sum });
  const [a, b] = [chanceOf(setup(compared[0])).m, chanceOf(setup(compared[1])).m];
  return {
    ...setup(b > a ? compared[1] : compared[0]),
    question: 'likelier',
    compared,
    options: [{ kind: 'number', value: compared[0] }, { kind: 'number', value: compared[1] }, { kind: 'equal' }],
    correct: a > b ? 0 : b > a ? 1 : 2,
  };
}

/**
 * The question the tool opens with: 9 and 10 can each be put together in six ways, yet 10 comes
 * up more often, 27 outcomes to 25.
 */
export const FIRST_TASK: ChanceTask = compareTask('3', 9, 10);

function newCompareTask(random: Random): ChanceTask {
  const count = pick(random, ['2', '3'] as const);
  const { min, max } = sumsFor('die', count);
  const sum = min + 1 + Math.floor(random() * (max - min - 1));
  // Sums as far from the two ends are equally likely: 9 and 12 on three dice.
  const mirror = min + max - sum;
  if (random() < 1 / 3 && mirror !== sum) return compareTask(count, sum, mirror);
  const near = [sum - 2, sum - 1, sum + 1, sum + 2].filter((value) => value >= min && value <= max);
  return compareTask(count, sum, pick(random, near));
}

export function newChanceTask(random: Random, question: ChanceQuestion = pick(random, CHANCE_QUESTIONS)): ChanceTask {
  if (question === 'likelier') return newCompareTask(random);
  if (question === 'atLeast') {
    const setup: Setup = { thing: pick(random, ['die', 'coin'] as const), count: pick(random, ['2', '3'] as const), kind: 'any', sum: 0 };
    const { m, n } = chanceOf(setup);
    const [k, values] = [Number(setup.count), VALUES[setup.thing].length];
    // The chances added up, all of them at once, the opposite event, exactly one.
    const slips = [[k, values], [1, n], [n - m, n], [k * (values - 1) ** (k - 1), n], [1, values], [1, 3]] as const;
    return { ...setup, question, compared: null, ...fractionOptions([m, n], slips) };
  }
  const setup = pick(random, EVENTS);
  const { m, n } = chanceOf(setup);
  const same = withoutOrder(insideOf(setup));
  if (question === 'count') {
    return { ...setup, question, compared: null, ...numberOptions(m, [same, 3 * Number(setup.count), m + 1, m - 1, m + 2, m + 3]) };
  }
  const { min, max } = sumsFor(setup.thing, setup.count);
  const slips = [
    // The order forgotten in both, then only in the event; every sum taken as equally likely.
    [same, withoutOrder(allOf(setup))],
    [same, n],
    [1, max - min + 1],
    [m + 1, n],
    [m - 1, n],
    [m + 2, n],
    [m + 3, n],
  ] as const;
  return { ...setup, question, compared: null, ...fractionOptions([m, n], slips) };
}

/** A different kind of question each time, so the four kinds come round. */
export function nextChanceTask(random: Random, previous: ChanceTask): ChanceTask {
  return newChanceTask(random, pick(random, CHANCE_QUESTIONS.filter((question) => question !== previous.question)));
}
