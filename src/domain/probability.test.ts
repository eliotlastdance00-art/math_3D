import { describe, expect, it } from 'vitest';
import { frequencies, happens, outcomes, probability, type ChanceEvent, type Outcome } from './probability';

const DIE = [1, 2, 3, 4, 5, 6];
const COIN = [0, 1];
const sum = (value: number): ChanceEvent => ({ kind: 'sum', sum: value });
const six: ChanceEvent = { kind: 'any', value: 6 };
const heads: ChanceEvent = { kind: 'any', value: 1 };

describe('outcomes', () => {
  it.each([[DIE, 1, 6], [DIE, 2, 36], [DIE, 3, 216], [COIN, 1, 2], [COIN, 2, 4], [COIN, 3, 8]])('%j × %d: %d different ones', (values, count, n) => {
    const all = outcomes(values, count);
    expect(all).toHaveLength(n);
    expect(new Set(all.map(String)).size).toBe(n);
    expect(all.every((outcome) => outcome.length === count)).toBe(true);
  });
});

describe('happens', () => {
  it('keeps the order of the dice: (1; 2) and (2; 1) both give 3', () => {
    expect(outcomes(DIE, 2).filter((outcome) => happens(sum(3), outcome))).toEqual([[1, 2], [2, 1]]);
  });
});

describe('probability', () => {
  it.each([
    ['one die, 6', DIE, sum(6), 1, 1],
    ['one die, even', DIE, { kind: 'even' }, 1, 3],
    ['two dice, sum 7', DIE, sum(7), 2, 6],
    ['two dice, at least one 6', DIE, six, 2, 36 - 25],
    ['two dice, the same', DIE, { kind: 'same' }, 2, 6],
    ['three dice, sum 9', DIE, sum(9), 3, 25],
    ['three dice, sum 10', DIE, sum(10), 3, 27],
    ['three dice, at least one 6', DIE, six, 3, 216 - 125],
    ['three dice, the same', DIE, { kind: 'same' }, 3, 6],
    ['three dice, all even', DIE, { kind: 'even' }, 3, 27],
    ['three dice, sum 2: impossible', DIE, sum(2), 3, 0],
    ['two coins, one head', COIN, sum(1), 2, 2],
    ['three coins, two heads', COIN, sum(2), 3, 3],
    ['three coins, at least one head', COIN, heads, 3, 7],
    ['three coins, the same', COIN, { kind: 'same' }, 3, 2],
  ] as [string, number[], ChanceEvent, number, number][])('%s', (_, values, event, count, m) => {
    expect(probability(event, outcomes(values, count))).toEqual({ m, n: values.length ** count });
  });

  it('the sums share out all the outcomes', () => {
    const all = outcomes(DIE, 3);
    const total = Array.from({ length: 16 }, (_, i) => probability(sum(i + 3), all).m).reduce((a, b) => a + b);
    expect(total).toBe(216);
  });
});

describe('frequencies', () => {
  const thrown: Outcome[] = [[6], [2], [6], [1]];
  it('counts throw by throw', () => {
    expect(frequencies(thrown, six)).toEqual([
      { n: 1, hits: 1 },
      { n: 2, hits: 1 },
      { n: 3, hits: 2 },
      { n: 4, hits: 2 },
    ]);
    expect(frequencies([], six)).toEqual([]);
  });

  it('thins a long run, but keeps its start, its end and the exact count', () => {
    const long = Array.from({ length: 9999 }, (_, i): Outcome => [(i % 6) + 1]);
    const path = frequencies(long, six);
    expect(path.length).toBeLessThan(400);
    expect(path.slice(0, 50).map(({ n }) => n)).toEqual(Array.from({ length: 50 }, (_, i) => i + 1));
    expect(path.at(-1)).toEqual({ n: 9999, hits: 1666 });
    for (const { n, hits } of path) expect(hits).toBe(Math.floor(n / 6));
  });
});
