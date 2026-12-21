import type { ChanceEvent, Outcome } from '../domain/probability';

export const THINGS = ['die', 'coin'] as const;
export type Thing = (typeof THINGS)[number];

/** What one of them can show. A coin: 1 is the side whose throws are counted, 0 the other. */
export const VALUES: Record<Thing, readonly number[]> = { die: [1, 2, 3, 4, 5, 6], coin: [0, 1] };

/** More than three do not fit into space. */
export const COUNTS = ['1', '2', '3'] as const;
export type Count = (typeof COUNTS)[number];

export type EventKind = ChanceEvent['kind'];
export type CoinEventKind = Exclude<EventKind, 'even'>;

/** With one die or coin "at least one" is only its value, and "all the same" always happens. */
export function eventsFor(thing: Thing, count: Count): readonly EventKind[] {
  if (thing === 'coin') return count === '1' ? ['sum'] : ['sum', 'any', 'same'];
  return count === '1' ? ['sum', 'even'] : ['sum', 'any', 'same', 'even'];
}

const highest = (thing: Thing) => Math.max(...VALUES[thing]);

export const sumsFor = (thing: Thing, count: Count) => ({
  min: Number(count) * Math.min(...VALUES[thing]),
  max: Number(count) * highest(thing),
});

/** The sum to start from: 10 for three dice, the plane near the middle of the cube. */
export const FIRST_SUM: Record<Thing, Record<Count, number>> = {
  die: { '1': 6, '2': 7, '3': 10 },
  coin: { '1': 1, '2': 1, '3': 1 },
};

/** "At least one" is about the highest value: a 6, or the side of the coin that is counted. */
export function eventOf(thing: Thing, kind: EventKind, sum: number): ChanceEvent {
  if (kind === 'sum') return { kind, sum };
  return kind === 'any' ? { kind, value: highest(thing) } : { kind };
}

export const THROWS = [1, 10, 100, 1000] as const;
/** Enough to see the frequency settle; the picture stays quick. */
export const MOST_THROWS = 10_000;

/** `times` more throws after the `done` ones, never past the most. */
export function throwMore(thing: Thing, count: Count, times: number, done: number, random: () => number): Outcome[] {
  const values = VALUES[thing];
  return Array.from({ length: Math.min(times, MOST_THROWS - done) }, () =>
    Array.from({ length: Number(count) }, () => values[Math.floor(random() * values.length)]!),
  );
}
