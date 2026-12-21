/**
 * Classical probability: finitely many equally likely outcomes, an event is some of them,
 * P(A) = m/n. Everything is counted one by one, so m and n are exact.
 */

/** What each die shows, first die first. */
export type Outcome = readonly number[];

export type DiceEvent = { kind: 'sum'; sum: number } | { kind: 'six' } | { kind: 'same' } | { kind: 'even' };

export const SIDES = 6;

/** Every outcome of `dice` dice in a row: 6, 36 or 216 of them for one, two or three. */
export function outcomes(dice: number): Outcome[] {
  let all: Outcome[] = [[]];
  for (let die = 0; die < dice; die++) {
    all = all.flatMap((outcome) => Array.from({ length: SIDES }, (_, i) => [...outcome, i + 1]));
  }
  return all;
}

export function happens(event: DiceEvent, outcome: Outcome): boolean {
  switch (event.kind) {
    case 'sum':
      return outcome.reduce((total, value) => total + value, 0) === event.sum;
    case 'six':
      return outcome.includes(SIDES);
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

export function probability(event: DiceEvent, dice: number): Probability {
  const all = outcomes(dice);
  return { m: all.filter((outcome) => happens(event, outcome)).length, n: all.length };
}
