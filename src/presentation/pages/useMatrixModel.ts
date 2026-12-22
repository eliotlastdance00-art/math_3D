import { useMemo, useState } from 'react';
import { nextSeeded, seeded, type Random, type Seeded } from '../../application/seed';
import { newMatrixTask, type MatrixTask } from '../../application/matrixTask';
import { PRESETS, presetOf, type PresetName } from '../../application/presets';
import { IDENTITY, transition, type Matrix3 } from '../../domain/matrix';
import type { Mode } from '../molecules/ModeSwitch';
import { forgetSharedTask, sharedSeed } from '../navigation/taskLink';
import { between, frameFor } from '../scene/matrixPicture';
import type { View } from '../scene/view';
import { useTween } from './useTween';

const START_VIEW: View = { yaw: -0.55, pitch: 0.42 };
/** Long enough to follow each arrow with the eye. */
const PLAY_MS = 1800;
/** Stepping back from the first cube, so that the new one will fit. */
const STEP_BACK_MS = 600;

const make = (random: Random) => newMatrixTask(random);
/** A different kind of question each time, so the four kinds come round; its seed is its link. */
const nextTask = (previous: MatrixTask | null) => nextSeeded(make, previous, Math.random);
/** The task a link brings, or a new one. */
function firstTask(): Seeded<MatrixTask> {
  const seed = sharedSeed('matrisa');
  return seed === null ? nextTask(null) : { seed, task: make(seeded(seed)) };
}

/**
 * Task mode (design §6): the matrix is given, the cube stays as it was until the guess,
 * then the change plays. Free mode: the student types, the cube follows at once.
 */
export function useMatrixModel() {
  const [mode, setMode] = useState<Mode>('task');
  const [{ seed, task }, setTask] = useState(firstTask);
  const [guess, setGuess] = useState<number | null>(null);
  /** Free mode starts from the task's matrix, so the student can play with it. */
  const [free, setFree] = useState<Matrix3>(IDENTITY);
  const [progress, setProgress] = useState(0);
  /** 0: the first cube fills the picture; 1: there is room for the new one. */
  const [distance, setDistance] = useState(0);
  const [view, setView] = useState(START_VIEW);
  const { play, stop } = useTween();

  const matrix = mode === 'task' ? task.matrix : free;
  const fullFrame = useMemo(() => frameFor(matrix), [matrix]);
  const frame = useMemo(() => between(frameFor(IDENTITY), fullFrame, distance), [fullFrame, distance]);
  const shown = useMemo(() => transition(matrix, progress), [matrix, progress]);
  const replay = () => play(PLAY_MS, (t) => setProgress(easeInOut(t)));
  /** First the picture steps back, then the cube changes: together they would hide how much it grows. */
  const stepBackAndPlay = () =>
    play(STEP_BACK_MS + PLAY_MS, (t) => {
      const passed = t * (STEP_BACK_MS + PLAY_MS);
      setDistance(easeInOut(Math.min(1, passed / STEP_BACK_MS)));
      setProgress(easeInOut(Math.max(0, passed - STEP_BACK_MS) / PLAY_MS));
    });

  return {
    mode,
    task,
    /** What the task's link carries. */
    seed,
    guess,
    matrix,
    shown,
    progress,
    frame,
    /** The frame the paper uses: the new cube is drawn there by hand. */
    fullFrame,
    view,
    /** The slider would give the answer away before the guess. */
    canScrub: mode === 'free' || guess !== null,
    choose: (next: Mode) => {
      if (next === mode) return;
      stop();
      setMode(next);
      if (next === 'free') {
        setFree(task.matrix);
        setProgress(1);
        setDistance(1);
      } else {
        setTask(nextTask(task));
        forgetSharedTask();
        setGuess(null);
        setProgress(0);
        setDistance(0);
      }
    },
    answer: (option: number) => {
      setGuess(option);
      stepBackAndPlay();
    },
    newTask: () => {
      stop();
      setTask(nextTask(task));
      forgetSharedTask();
      setGuess(null);
      setProgress(0);
      setDistance(0);
    },
    /** A typed number shows its result at once (design §6, free mode). */
    change: (next: Matrix3) => {
      stop();
      setFree(next);
      setProgress(1);
    },
    preset: mode === 'free' ? presetOf(free) : null,
    /** An example plays its change from the first cube, so its effect is seen happening. */
    pick: (name: PresetName) => {
      const preset = PRESETS.find((p) => p.name === name);
      if (!preset) return;
      stop();
      setFree(preset.matrix);
      setProgress(0);
      replay();
    },
    scrub: (value: number) => {
      stop();
      setDistance(1);
      setProgress(value);
    },
    replay: () => {
      setDistance(1);
      replay();
    },
    turnTo: setView,
  };
}

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
