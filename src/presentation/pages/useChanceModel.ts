import { useCallback, useMemo, useState } from 'react';
import {
  eventOf,
  eventsFor,
  FIRST_SUM,
  throwMore,
  VALUES,
  type Count,
  type EventKind,
  type Thing,
} from '../../application/chanceEvents';
import { frequencies, happens, outcomes, probability, type Outcome } from '../../domain/probability';
import type { View } from '../scene/view';

const START_VIEW: View = { yaw: -0.6, pitch: 0.42 };

/** What is thrown, the event, the throws so far and how the picture is turned. */
export function useChanceModel() {
  const [view, turnTo] = useState(START_VIEW);
  const [thing, setThing] = useState<Thing>('die');
  const [count, setCount] = useState<Count>('3');
  const [kind, chooseEvent] = useState<EventKind>('sum');
  const [sum, chooseSum] = useState(FIRST_SUM.die['3']);
  const [thrown, setThrown] = useState<readonly Outcome[]>([]);
  const event = useMemo(() => eventOf(thing, kind, sum), [thing, kind, sum]);
  const box = useMemo(() => ({ count: Number(count), values: VALUES[thing] }), [thing, count]);
  const all = useMemo(() => outcomes(box.values, box.count), [box]);

  /** Other things are another experiment. The event stays when it still makes sense. */
  function take(nextThing: Thing, nextCount: Count) {
    if (nextThing === thing && nextCount === count) return;
    setThing(nextThing);
    setCount(nextCount);
    chooseSum(FIRST_SUM[nextThing][nextCount]);
    if (!eventsFor(nextThing, nextCount).includes(kind)) chooseEvent('sum');
    setThrown([]);
  }

  return {
    view,
    turnTo,
    thing,
    count,
    kind,
    sum,
    box,
    all,
    isInside: useCallback((outcome: Outcome) => happens(event, outcome), [event]),
    chance: useMemo(() => probability(event, all), [event, all]),
    chooseEvent,
    chooseSum,
    chooseThing: (next: Thing) => take(next, count),
    chooseCount: (next: Count) => take(thing, next),
    /** The same throws are counted anew for another event: nothing has to be thrown again. */
    path: useMemo(() => frequencies(thrown, event), [thrown, event]),
    last: thrown.at(-1) ?? null,
    throwTimes: (times: number) => setThrown([...thrown, ...throwMore(thing, count, times, thrown.length, Math.random)]),
    clear: () => setThrown([]),
  };
}
