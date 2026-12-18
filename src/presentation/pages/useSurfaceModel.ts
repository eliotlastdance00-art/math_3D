import { useMemo, useState } from 'react';
import { formulaOf, surfacePresetOf, type SurfacePresetName } from '../../application/surfacePresets';
import { parseFormula, type Formula } from '../../domain/formula';
import { sampleGrid, SQUARE } from '../../domain/surface';
import { surfaceFrame } from '../scene/surfacePicture';
import type { View } from '../scene/view';

const START_VIEW: View = { yaw: -0.6, pitch: 0.5 };
/** Cells along each side: smooth enough, and 576 faces keep turning quick on a phone. */
export const SURFACE_CELLS = 24;
const FALLBACK: Formula = (x, y) => x * x + y * y;

/** The formula on show, always one that can be read: the field keeps an unreadable draft to itself. */
export function useSurfaceModel() {
  const [formula, setFormula] = useState(formulaOf('bowl'));
  const [view, setView] = useState(START_VIEW);
  const f = useMemo(() => {
    const parsed = parseFormula(formula);
    return parsed.ok ? parsed.f : FALLBACK;
  }, [formula]);
  const grid = useMemo(() => sampleGrid(f, SQUARE, SURFACE_CELLS), [f]);
  const frame = useMemo(() => surfaceFrame(grid), [grid]);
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
  };
}
