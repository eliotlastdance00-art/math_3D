import { expect, it } from 'vitest';
import { probability, type DiceEvent } from '../domain/probability';
import { DICE, eventsFor, FIRST_SUM, sumsFor } from './diceEvents';

it.each(DICE)('every event offered for %s dice may happen or not', (dice) => {
  const { min, max } = sumsFor(dice);
  const sums = Array.from({ length: max - min + 1 }, (_, i): DiceEvent => ({ kind: 'sum', sum: min + i }));
  const others = eventsFor(dice).flatMap((kind): DiceEvent[] => (kind === 'sum' ? [] : [{ kind }]));
  for (const event of [...sums, ...others]) {
    const { m, n } = probability(event, Number(dice));
    expect(m, JSON.stringify(event)).toBeGreaterThan(0);
    expect(m, JSON.stringify(event)).toBeLessThan(n);
  }
  expect(FIRST_SUM[dice]).toBeGreaterThanOrEqual(min);
  expect(FIRST_SUM[dice]).toBeLessThanOrEqual(max);
});
