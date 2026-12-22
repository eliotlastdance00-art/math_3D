import { happens, outcomes } from '../../domain/probability';
import { eventOf, VALUES } from '../chanceEvents';
import { reduced, type ChanceTask, type Setup } from '../chanceTask';
import { step, type Step } from './step';

const times = (value: number, count: number) => Array.from({ length: count }, () => String(value)).join('·');
/** "6·6 = 36", or just "6" for one die. */
const power = (value: number, count: number) => (count === 1 ? String(value) : `${times(value, count)} = ${value ** count}`);
const factorial = (n: number): number => (n < 2 ? 1 : n * factorial(n - 1));

const insideOf = ({ thing, count, kind, sum }: Setup) =>
  outcomes(VALUES[thing], Number(count)).filter((outcome) => happens(eventOf(thing, kind, sum), outcome));

/** Every way to put a sum together, those that come up in as many orders on one line. */
function waysToSum(setup: Setup): Step {
  const orders = new Map<string, number>();
  for (const outcome of insideOf(setup)) {
    const way = [...outcome].sort((a, b) => a - b).join(' + ');
    orders.set(way, (orders.get(way) ?? 0) + 1);
  }
  const groups = [...new Set(orders.values())].sort((a, b) => b - a).map((size) => ({ size, ways: [...orders].filter(([, n]) => n === size).map(([way]) => way) }));
  const total = [...orders.values()].reduce((all, size) => all + size, 0);
  const lines = groups.map(({ size, ways }) => `${ways.join(' = ')} = ${setup.sum}:  ${ways.length}·${size} = ${ways.length * size}`);
  const added = groups.map(({ size, ways }) => ways.length * size);
  return step('waysToSum', ...lines, added.length === 1 ? `m = ${total}` : `m = ${added.join(' + ')} = ${total}`);
}

function countSteps(setup: Setup): Step {
  const { thing, kind, sum } = setup;
  const [values, count] = [VALUES[thing].length, Number(setup.count)];
  const n = values ** count;
  switch (kind) {
    case 'any':
      return step('opposite', power(values - 1, count), `m = ${n} − ${(values - 1) ** count} = ${n - (values - 1) ** count}`);
    case 'same':
      return step('sameValue', `m = ${[values, ...Array.from({ length: count - 1 }, () => 1)].join('·')} = ${values}`);
    case 'even':
      return step('evenValues', `m = ${power(3, count)}`);
    case 'sum':
      if (thing === 'die') return waysToSum(setup);
      return step('coinPlaces', `m = ${count}!/(${sum}!·${count - sum}!) = ${factorial(count) / (factorial(sum) * factorial(count - sum))}`);
  }
}

/** How the task's answer is worked out by hand. */
export function chanceSolution(task: ChanceTask): Step[] {
  const { question, compared, thing, count } = task;
  if (compared) {
    const [a, b] = compared.map((sum) => insideOf({ ...task, sum }).length) as [number, number];
    return [...compared.map((sum) => waysToSum({ ...task, sum })), step('compare', `${a} ${a < b ? '<' : a > b ? '>' : '='} ${b}`)];
  }
  const counted = countSteps(task);
  if (question === 'count') return [counted];
  const m = insideOf(task).length;
  const n = VALUES[thing].length ** Number(count);
  const { p, q } = reduced(m, n);
  const lowest = q === 1 ? String(p) : `${p}/${q}`;
  return [
    step('allOutcomes', `n = ${power(VALUES[thing].length, Number(count))}`),
    counted,
    step('divide', `P(A) = m/n = ${m}/${n}${q === n ? '' : ` = ${lowest}`}`),
  ];
}
