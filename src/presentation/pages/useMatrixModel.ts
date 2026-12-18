import { useMemo, useState } from 'react';
import { transition, type Matrix3 } from '../../domain/matrix';
import { frameFor } from '../scene/matrixPicture';
import type { View } from '../scene/view';
import { useTween } from './useTween';

/** The first example: stretching along x, from the list in design §6. */
const START: Matrix3 = [
  [2, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];
const START_VIEW: View = { yaw: -0.55, pitch: 0.42 };
/** Long enough to follow each arrow with the eye. */
const PLAY_MS = 1800;

/** Free mode: the matrix, how far the animation is, and how the picture is turned. */
export function useMatrixModel() {
  const [matrix, setMatrix] = useState(START);
  const [progress, setProgress] = useState(1);
  const [view, setView] = useState(START_VIEW);
  const { play, stop } = useTween();

  const frame = useMemo(() => frameFor(matrix), [matrix]);
  const shown = useMemo(() => transition(matrix, progress), [matrix, progress]);

  return {
    matrix,
    shown,
    progress,
    frame,
    view,
    /** A typed number shows its result at once (design §6, free mode). */
    change: (next: Matrix3) => {
      stop();
      setMatrix(next);
      setProgress(1);
    },
    scrub: (value: number) => {
      stop();
      setProgress(value);
    },
    replay: () => play(PLAY_MS, (t) => setProgress(easeInOut(t))),
    turnTo: setView,
  };
}

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
