import { describe, expect, it } from 'vitest';
import { happens, outcomes, probability } from '../domain/probability';
import { COUNTS, eventOf, eventsFor, FIRST_SUM, MOST_THROWS, sumsFor, THINGS, throwMore, VALUES } from './chanceEvents';

const cases = THINGS.flatMap((thing) => COUNTS.map((count) => [thing, count] as const));

it.each(cases)('%s × %s: every event offered may happen or not', (thing, count) => {
  const { min, max } = sumsFor(thing, count);
  const sums = Array.from({ length: max - min + 1 }, (_, i) => min + i);
  const all = outcomes(VALUES[thing], Number(count));
  for (const kind of eventsFor(thing, count)) {
    for (const sum of sums) {
      const { m, n } = probability(eventOf(thing, kind, sum), all);
      expect(m, `${kind} ${sum}`).toBeGreaterThan(0);
      expect(m, `${kind} ${sum}`).toBeLessThan(n);
    }
  }
  expect(sums).toContain(FIRST_SUM[thing][count]);
});

/** A fixed sequence of "random" numbers (mulberry32). */
function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

describe('throwMore', () => {
  it.each(cases)('%s × %s: throws only possible outcomes, and all of them in the end', (thing, count) => {
    const thrown = throwMore(thing, count, MOST_THROWS, 0, seeded(7));
    expect(new Set(thrown.map(String))).toEqual(new Set(outcomes(VALUES[thing], Number(count)).map(String)));
  });

  it('comes near the probability in 10 000 throws', () => {
    const event = eventOf('die', 'any', 0);
    const thrown = throwMore('die', '3', MOST_THROWS, 0, seeded(1));
    // Five standard deviations: √(pq/n) ≈ 0.005.
    expect(Math.abs(thrown.filter((o) => happens(event, o)).length / MOST_THROWS - 91 / 216)).toBeLessThan(0.025);
  });

  it('stops at the most', () => {
    expect(throwMore('coin', '1', 1000, MOST_THROWS - 3, Math.random)).toHaveLength(3);
    expect(throwMore('coin', '1', 1000, MOST_THROWS, Math.random)).toEqual([]);
  });
});
