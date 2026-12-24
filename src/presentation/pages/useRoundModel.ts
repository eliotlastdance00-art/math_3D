import { useMemo, useState } from 'react';
import { newRoundTask, type RoundTask } from '../../application/roundTask';
import { nextSeeded, seeded, type Random, type Seeded } from '../../application/seed';
import { gammaOf, sectionOf, type RoundKind } from '../../domain/roundSolids';
import type { Mode } from '../molecules/ModeSwitch';
import { forgetSharedTask, sharedSeed } from '../navigation/taskLink';
import type { View } from '../scene/view';
import { planeOf, solidOf, START, withAt, withKind, withSize, withTask, withTilt, type RoundSize } from './roundState';

/** A little from the side and from above, so the cut face is seen at once. */
const START_VIEW: View = { yaw: -0.6, pitch: 0.42 };

const make = (random: Random) => newRoundTask(random);
/** A different kind of question each time, so the four kinds come round; its seed is its link. */
const nextTask = (previous: RoundTask | null) => nextSeeded(make, previous, Math.random);
/** The task a link brings, or a new one. */
function firstTask(): Seeded<RoundTask> {
  const seed = sharedSeed('aylanma');
  return seed === null ? nextTask(null) : { seed, task: make(seeded(seed)) };
}

/**
 * The Aýlanma page's state and the section it gives. Task mode (design §6): the solid and the
 * plane are given, the cut is shown after the guess. Free mode goes on from the task.
 */
export function useRoundModel() {
  const [mode, setMode] = useState<Mode>('task');
  const [{ seed, task }, setTask] = useState(firstTask);
  const [guess, setGuess] = useState<number | null>(null);
  const [state, setState] = useState(START);
  const [view, setView] = useState<View>(START_VIEW);
  const isTask = mode === 'task';
  const freeSolid = useMemo(() => solidOf(state), [state]);
  const freePlane = useMemo(() => planeOf(state), [state]);
  const solid = isTask ? task.solid : freeSolid;
  const plane = isTask ? task.plane : freePlane;
  const section = useMemo(() => sectionOf(solid, plane), [solid, plane]);

  const another = () => {
    setTask(nextTask(task));
    forgetSharedTask();
    setGuess(null);
  };
  return {
    mode,
    task,
    /** What the task's link carries. */
    seed,
    guess,
    /** Before the guess the cut is not drawn: it is the answer. */
    isHidden: isTask && guess === null,
    answer: setGuess,
    newTask: another,
    choose: (next: Mode) => {
      if (next === mode) return;
      setMode(next);
      // Free mode goes on from the task's solid and plane, so the student can play with the cut;
      // back in task mode that cut has been seen, so a new task comes.
      if (next === 'free') setState((s) => withTask(s, task.solid, task.plane));
      else another();
    },
    state,
    solid,
    plane,
    section,
    gamma: gammaOf(solid),
    view,
    turnTo: setView,
    chooseKind: (kind: RoundKind) => setState((s) => withKind(s, kind)),
    setSize: (name: RoundSize, value: number) => setState((s) => withSize(s, name, value)),
    setTilt: (tilt: number) => setState((s) => withTilt(s, tilt)),
    setAt: (at: number) => setState((s) => withAt(s, at)),
  };
}
