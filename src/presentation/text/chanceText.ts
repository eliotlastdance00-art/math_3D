import { ordersOf, type Setup } from '../../application/chanceTask';
import type { Outcome } from '../../domain/probability';
import type { Messages } from '../../i18n/messages';

/** An outcome such as (1; 2) and a sum such as 216 − 125 = 91 stay on one line. */
export const whole = (text: string) => text.replaceAll('; ', ';\u00a0').replace(/ ([=−·]) /g, '\u00a0$1\u00a0');

/** "27/216 = 0,125": "=" only when the three decimals shown are exact. */
export function fraction(m: number, n: number, exact: (value: number) => string): string {
  const value = (m / n) * 1000;
  return `${m}/${n} ${Math.abs(value - Math.round(value)) < 1e-9 ? '=' : '≈'} ${exact(m / n)}`;
}

/** What one die or coin shows, as written on the axes. */
export const side = (t: Messages['chance'], { thing }: Pick<Setup, 'thing'>, value: number): string =>
  thing === 'coin' ? t.coinSides[value === 1 ? 1 : 0] : String(value);

/** (3; 1; 6), or just the value for a single die or coin. */
export const written = (t: Messages['chance'], setup: Pick<Setup, 'thing'>, outcome: Outcome): string => {
  const sides = outcome.map((value) => side(t, setup, value));
  return sides.length === 1 ? sides.join() : `(${sides.join('; ')})`;
};

/** Where the event's cubes stand, or which outcomes they are, and so how to count them. */
export function whyOf(t: Messages['chance'], setup: Setup, inside: readonly Outcome[], n: number): string {
  if (setup.thing === 'die') return t.why.die[setup.count][setup.kind];
  if (setup.kind === 'any') return t.why.coin.any(String(n), String(inside.length));
  if (setup.kind === 'same') return t.why.coin.same;
  const list = t.why.coin.sum(inside.map((outcome) => written(t, setup, outcome)).join(', '));
  return inside.length > 1 ? `${list} ${t.why.coin.order}` : list;
}

/** "3 kubjagaz oklanýar." */
export const thrownText = (t: Messages['chance'], { thing, count }: Setup): string =>
  count === '1' ? t.task.oneThrown[thing] : t.task.thrown(t.counts[thing][count]);

/** The event inside a sentence: "jemi 9", "hiç bolmanda bir 6". */
export function eventPhrase(t: Messages['chance'], { thing, count, kind, sum }: Setup): string {
  const isOneDie = thing === 'die' && count === '1';
  if (kind === 'sum') return isOneDie ? t.task.numberIs(sum) : t.task.sumIs[thing](sum);
  const name = isOneDie && kind === 'even' ? t.oneDie.even : thing === 'coin' && kind !== 'even' ? t.events.coin[kind] : t.events.die[kind];
  return name.charAt(0).toLowerCase() + name.slice(1);
}

/** "Jemi 9: 3 · 6 + 2 · 3 + 1 = 25." */
function counted(t: Messages['chance'], setup: Setup, sum: number): string {
  const parts = ordersOf({ ...setup, sum });
  const total = parts.reduce((all, { choices, orders }) => all + choices * orders, 0);
  const terms = parts.map(({ choices, orders }) => (orders === 1 || choices === 1 ? String(choices * orders) : `${choices} · ${orders}`));
  const isPlain = terms.length === 1 && terms[0] === String(total);
  return `${t.task.sum(String(sum))}: ${isPlain ? '' : `${terms.join(' + ')} = `}${total}.`;
}

/** Why the event has as many outcomes as it has, line by line: the sums of dice by their orders. */
export function reasonOf(
  t: Messages['chance'],
  setup: Setup,
  compared: readonly number[] | null,
  inside: readonly Outcome[],
  n: number,
): string[] {
  const { thing, count, kind, sum } = setup;
  if (thing === 'coin' || kind !== 'sum' || count === '1') return [whyOf(t, setup, inside, n)];
  return [t.task.orders[count], ...(compared ?? [sum]).map((value) => counted(t, setup, value))];
}
