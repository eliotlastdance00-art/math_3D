import { useMemo, useState } from 'react';
import { formulaOf, surfacePresetOf, type SurfacePresetName } from '../../application/surfacePresets';
import { parseFormula, type Formula } from '../../domain/formula';
import { sampleGrid, SQUARE } from '../../domain/surface';
import { cutPicture, type Cut, type CutPlace } from '../scene/surfaceCuts';
import { surfaceFrame } from '../scene/surfacePicture';
import type { View } from '../scene/view';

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

/** The formula on show, always one that can be read: the field keeps an unreadable draft to itself. */
export function useSurfaceModel() {
  const [formula, setFormula] = useState(formulaOf('bowl'));
  const [view, setView] = useState(START_VIEW);
  const [cut, setCut] = useState<Cut>('level');
  const [level, setLevel] = useState(2);
  const [point, setPoint] = useState({ x0: 1, y0: 0.5 });
  const f = useMemo(() => {
    const parsed = parseFormula(formula);
    return parsed.ok ? parsed.f : FALLBACK;
  }, [formula]);
  const grid = useMemo(() => sampleGrid(f, SQUARE, SURFACE_CELLS), [f]);
  const frame = useMemo(() => surfaceFrame(grid), [grid]);
  // A new function keeps the level inside its own heights.
  const c = Math.min(frame.zTo, Math.max(frame.zFrom, level));
  const place: CutPlace = { c, ...point };
  const picture = useMemo(() => cutPicture(f, cut, { c, x0: point.x0, y0: point.y0 }, frame), [f, cut, c, point, frame]);
  return {
    formula,
    f,
    grid,
    frame,
    view,
    preset: surfacePresetOf(formula),
    type: setFormula,
    pick: (name: SurfacePresetName) => setFormula(formulaOf(name)),
    turnTo: setView,
    cut,
    place,
    picture,
    chooseCut: (next: Cut) => {
      setCut(next);
      const facing = FACING[next];
      if (facing) setView(facing);
    },
    /** Sliders give values like 0.30000000000000004: kept to their step. */
    moveLevel: (value: number) => setLevel(Math.round(value * 10) / 10),
    movePoint: (axis: 'x0' | 'y0', value: number) => setPoint((old) => ({ ...old, [axis]: Math.round(value * 10) / 10 })),
  };
}
