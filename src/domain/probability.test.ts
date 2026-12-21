import { describe, expect, it } from 'vitest';
import { happens, outcomes, probability, type DiceEvent } from './probability';

const sum = (value: number): DiceEvent => ({ kind: 'sum', sum: value });

describe('outcomes', () => {
  it.each([[1, 6], [2, 36], [3, 216]])('%d dice have %d different outcomes', (dice, count) => {
    const all = outcomes(dice);
    expect(all).toHaveLength(count);
    expect(new Set(all.map(String)).size).toBe(count);
    expect(all.every((outcome) => outcome.length === dice)).toBe(true);
  });
});

describe('happens', () => {
  it('keeps the order of the dice: (1; 2) and (2; 1) both give 3', () => {
    expect(outcomes(2).filter((outcome) => happens(sum(3), outcome))).toEqual([[1, 2], [2, 1]]);
  });
});

describe('probability', () => {
  it.each([
    ['one die, 6', sum(6), 1, 1],
    ['one die, even', { kind: 'even' }, 1, 3],
    ['two dice, sum 7', sum(7), 2, 6],
    ['two dice, at least one 6', { kind: 'six' }, 2, 36 - 25],
    ['two dice, the same', { kind: 'same' }, 2, 6],
    ['three dice, sum 9', sum(9), 3, 25],
    ['three dice, sum 10', sum(10), 3, 27],
    ['three dice, at least one 6', { kind: 'six' }, 3, 216 - 125],
    ['three dice, the same', { kind: 'same' }, 3, 6],
    ['three dice, all even', { kind: 'even' }, 3, 27],
    ['three dice, sum 2: impossible', sum(2), 3, 0],
  ] as [string, DiceEvent, number, number][])('%s', (_, event, dice, m) => {
    expect(probability(event, dice)).toEqual({ m, n: 6 ** dice });
  });

  it('the sums share out all the outcomes', () => {
    const total = Array.from({ length: 16 }, (_, i) => probability(sum(i + 3), 3).m).reduce((a, b) => a + b);
    expect(total).toBe(216);
  });
});
