import { useMemo, useState } from 'react';
import { nextSeeded, seeded, type Random, type Seeded } from '../../application/seed';
import { newSurfaceTask, type SurfaceQuestion, type SurfaceTask } from '../../application/surfaceTask';
import { formulaOf, surfacePresetOf, type SurfacePresetName } from '../../application/surfacePresets';
import { parseFormula, type Formula } from '../../domain/formula';
import { sampleGrid, SQUARE } from '../../domain/surface';
import { cutPicture, type Cut, type CutPicture, type CutPlace } from '../scene/surfaceCuts';
import { surfaceFrame } from '../scene/surfacePicture';
import type { View } from '../scene/view';
import type { Mode } from '../molecules/ModeSwitch';
import { forgetSharedTask, sharedSeed } from '../navigation/taskLink';

const START_VIEW: View = { yaw: -0.6, pitch: 0.5 };
/** Cells along each side: smooth enough, and 576 faces keep turning quick on a phone. */
export const SURFACE_CELLS = 24;
const FALLBACK: Formula = (x, y) => x * x + y * y;
/**
 * A derivative is read off the cut curve: the picture turns to face its plane, a little from
 * the side so the surface still looks solid; the axis of the derivative points right.
 */
const FACING: Partial<Record<Cut, View>> = {
  alongX: { yaw: Math.PI / 2 - 0.45, pitch: 0.3 },
  alongY: { yaw: -0.45, pitch: 0.3 },
};

const make = (random: Random) => newSurfaceTask(random);
/** A different kind of question each time, so the four kinds come round; its seed is its link. */
const nextTask = (previous: SurfaceTask | null) => nextSeeded(make, previous, Math.random);
/** The task a link brings, or a new one. */
function firstTask(): Seeded<SurfaceTask> {
  const seed = sharedSeed('funksiya');
  return seed === null ? nextTask(null) : { seed, task: make(seeded(seed)) };
}

/** The cut that shows the answer: the plane of the derivative asked about, or z = C. */
const ANSWER_CUT: Record<SurfaceQuestion, Cut> = { level: 'level', signX: 'alongX', signY: 'alongY', slopeX: 'alongX' };
/**
 * The level of a shape task goes through (t; t/2): there no task function has its vertex value,
 * so the curves are true ones. t is the largest that keeps C well inside the picture's box.
 */
function levelSpot(f: Formula) {
  const t = [1, 0.75, 0.5].find((s) => Math.abs(f(s, s / 2)) <= 3) ?? 0.5;
  return { x0: t, y0: t / 2 };
}

/**
 * Task mode (design §4): the function is given and only A is marked; after the guess the cut
 * that answers it is drawn. Free mode: any formula, any cut. The formula on show is always one
 * that can be read: the field keeps an unreadable draft to itself.
 */
export function useSurfaceModel() {
  const [mode, setMode] = useState<Mode>('task');
  const [{ seed, task }, setTask] = useState(firstTask);
  const [guess, setGuess] = useState<number | null>(null);
  const [free, setFree] = useState(formulaOf('bowl'));
  const [view, setView] = useState(START_VIEW);
  const [freeCut, setCut] = useState<Cut>('level');
  const [level, setLevel] = useState(2);
  const [freePoint, setPoint] = useState({ x0: 1, y0: 0.5 });
  const isTask = mode === 'task';
  const formula = isTask ? task.formula : free;
  const cut = isTask ? ANSWER_CUT[task.question] : freeCut;
  const f = useMemo(() => {
    const parsed = parseFormula(formula);
    return parsed.ok ? parsed.f : FALLBACK;
  }, [formula]);
  const point = isTask ? (task.question === 'level' ? levelSpot(f) : task.point) : freePoint;
  const grid = useMemo(() => sampleGrid(f, SQUARE, SURFACE_CELLS), [f]);
  const frame = useMemo(() => surfaceFrame(grid), [grid]);
  // A new function keeps the level inside its own heights.
  // A task's level is kept to tenths, as the slider shows it.
  const c = isTask ? Math.round(f(point.x0, point.y0) * 10) / 10 : Math.min(frame.zTo, Math.max(frame.zFrom, level));
  const place: CutPlace = { c, ...point };
  const { x0, y0 } = point;
  const full = useMemo(() => cutPicture(f, cut, { c, x0, y0 }, frame), [f, cut, c, x0, y0, frame]);
  // Before the guess the cut would give the answer away: only A is marked.
  const isHidden = isTask && guess === null;
  const picture: CutPicture = isHidden
    ? { ...full, lines: [], panes: [], tangent: null, plane: null, point: task.question === 'level' ? null : full.point }
    : full;
  const face = (next: Cut) => {
    const facing = FACING[next];
    if (facing) setView(facing);
  };
  return {
    mode,
    task,
    /** What the task's link carries. */
    seed,
    guess,
    isHidden,
    choose: (next: Mode) => {
      if (next === mode) return;
      setMode(next);
      if (next === 'free') {
        // Free mode goes on from the task's function and cut, so the student can play with it.
        setFree(task.formula);
        setCut(cut);
        setPoint(point);
        setLevel(Math.round(c * 10) / 10);
      } else {
        setTask(nextTask(task));
        forgetSharedTask();
        setGuess(null);
        setView(START_VIEW);
      }
    },
    answer: (option: number) => {
      setGuess(option);
      face(cut);
    },
    newTask: () => {
      setTask(nextTask(task));
      forgetSharedTask();
      setGuess(null);
      setView(START_VIEW);
    },
    formula,
    f,
    grid,
    frame,
    view,
    preset: surfacePresetOf(formula),
    type: setFree,
    pick: (name: SurfacePresetName) => setFree(formulaOf(name)),
    turnTo: setView,
    cut,
    place,
    picture,
    chooseCut: (next: Cut) => {
      setCut(next);
      face(next);
    },
    /** Sliders give values like 0.30000000000000004: kept to their step. */
    moveLevel: (value: number) => setLevel(Math.round(value * 10) / 10),
    movePoint: (axis: 'x0' | 'y0', value: number) => setPoint((old) => ({ ...old, [axis]: Math.round(value * 10) / 10 })),
  };
}
