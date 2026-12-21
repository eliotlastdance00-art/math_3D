import { useCallback, useMemo, useState } from 'react';
import { eventOf, eventsFor, FIRST_SUM, throwMore, VALUES, type Count, type EventKind, type Thing } from '../../application/chanceEvents';
import { FIRST_TASK, nextChanceTask, type ChanceTask, type Setup } from '../../application/chanceTask';
import { frequencies, happens, outcomes, probability, type Outcome } from '../../domain/probability';
import type { Mode } from '../molecules/ModeSwitch';
import type { View } from '../scene/view';

const START_VIEW: View = { yaw: -0.6, pitch: 0.42 };

const setupOf = ({ thing, count, kind, sum }: ChanceTask): Setup => ({
  thing,
  count,
  kind,
  // A task about another event has no sum of its own: the slider needs one to start from.
  sum: kind === 'sum' ? sum : FIRST_SUM[thing][count],
});

/**
 * Task mode (design §4): all the outcomes are drawn alike; after the guess those of the event
 * stand out, and it can be tried by throwing. Free mode: any event, starting from the task's.
 */
export function useChanceModel() {
  const [view, turnTo] = useState(START_VIEW);
  const [mode, setMode] = useState<Mode>('task');
  const [task, setTask] = useState(FIRST_TASK);
  const [guess, setGuess] = useState<number | null>(null);
  /** What is on show: the task's own until it is changed in free mode or by comparing. */
  const [setup, setSetup] = useState(() => setupOf(FIRST_TASK));
  const [thrown, setThrown] = useState<readonly Outcome[]>([]);
  const { thing, count, kind, sum } = setup;
  const isHidden = mode === 'task' && guess === null;

  const event = useMemo(() => eventOf(thing, kind, sum), [thing, kind, sum]);
  const box = useMemo(() => ({ count: Number(count), values: VALUES[thing] }), [thing, count]);
  const all = useMemo(() => outcomes(box.values, box.count), [box]);

  /** Other things are another experiment. The event stays when it still makes sense. */
  function take(nextThing: Thing, nextCount: Count) {
    if (nextThing === thing && nextCount === count) return;
    setSetup({
      thing: nextThing,
      count: nextCount,
      kind: eventsFor(nextThing, nextCount).includes(kind) ? kind : 'sum',
      sum: FIRST_SUM[nextThing][nextCount],
    });
    setThrown([]);
  }
  function start(next: ChanceTask) {
    setTask(next);
    setGuess(null);
    setSetup(setupOf(next));
    setThrown([]);
  }

  return {
    view,
    turnTo,
    mode,
    choose: (next: Mode) => {
      if (next === mode) return;
      setMode(next);
      if (next === 'task') start(nextChanceTask(Math.random, task));
    },
    task,
    guess,
    answer: setGuess,
    newTask: () => start(nextChanceTask(Math.random, task)),
    isHidden,
    setup,
    box,
    all,
    /** Nothing stands out before the guess. */
    isInside: useCallback((outcome: Outcome) => !isHidden && happens(event, outcome), [event, isHidden]),
    chance: useMemo(() => probability(event, all), [event, all]),
    chooseEvent: (next: EventKind) => setSetup({ ...setup, kind: next }),
    chooseSum: (next: number) => setSetup({ ...setup, sum: next }),
    chooseThing: (next: Thing) => take(next, count),
    chooseCount: (next: Count) => take(thing, next),
    /** The same throws are counted anew for another event: nothing has to be thrown again. */
    path: useMemo(() => frequencies(thrown, event), [thrown, event]),
    last: thrown.at(-1) ?? null,
    throwTimes: (times: number) => setThrown([...thrown, ...throwMore(thing, count, times, thrown.length, Math.random)]),
    clear: () => setThrown([]),
  };
}
