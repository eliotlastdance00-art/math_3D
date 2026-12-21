/**
 * Classical probability: finitely many equally likely outcomes, an event is some of them,
 * P(A) = m/n. Everything is counted one by one, so m and n are exact.
 */

/** What each die or coin shows, the first one first. */
export type Outcome = readonly number[];

export type ChanceEvent = { kind: 'sum'; sum: number } | { kind: 'any'; value: number } | { kind: 'same' } | { kind: 'even' };

/** Every outcome of `count` things in a row, each showing one of `values`: 6³ = 216 for three dice. */
export function outcomes(values: readonly number[], count: number): Outcome[] {
  let all: Outcome[] = [[]];
  for (let i = 0; i < count; i++) all = all.flatMap((outcome) => values.map((value) => [...outcome, value]));
  return all;
}

export function happens(event: ChanceEvent, outcome: Outcome): boolean {
  switch (event.kind) {
    case 'sum':
      return outcome.reduce((total, value) => total + value, 0) === event.sum;
    case 'any':
      return outcome.includes(event.value);
    case 'same':
      return outcome.every((value) => value === outcome[0]);
    case 'even':
      return outcome.every((value) => value % 2 === 0);
  }
}

export interface Probability {
  /** Outcomes of the event. */
  m: number;
  /** All outcomes. */
  n: number;
}

export const probability = (event: ChanceEvent, all: readonly Outcome[]): Probability => ({
  m: all.filter((outcome) => happens(event, outcome)).length,
  n: all.length,
});

/** The relative frequency after `n` throws. */
export interface Frequency {
  n: number;
  /** Throws in which the event happened. */
  hits: number;
}

/**
 * How the frequency went, throw by throw. A long run is thinned to about `points` steps, but the
 * first ones, where it jumps most, and the last are kept.
 */
export function frequencies(thrown: readonly Outcome[], event: ChanceEvent, points = 300): Frequency[] {
  const step = Math.max(1, Math.ceil(thrown.length / points));
  let hits = 0;
  return thrown.flatMap((outcome, i) => {
    const n = i + 1;
    if (happens(event, outcome)) hits++;
    return n <= 50 || n % step === 0 || n === thrown.length ? [{ n, hits }] : [];
  });
}
