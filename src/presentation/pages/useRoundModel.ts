import { useMemo, useState } from 'react';
import { gammaOf, sectionOf, type RoundKind } from '../../domain/roundSolids';
import type { View } from '../scene/view';
import { planeOf, solidOf, START, withAt, withKind, withSize, withTilt, type RoundSize } from './roundState';

/** A little from the side and from above, so the cut face is seen at once. */
const START_VIEW: View = { yaw: -0.6, pitch: 0.42 };

/** The Aýlanma page's state and the section it gives. */
export function useRoundModel() {
  const [state, setState] = useState(START);
  const [view, setView] = useState<View>(START_VIEW);
  const solid = useMemo(() => solidOf(state), [state]);
  const plane = useMemo(() => planeOf(state), [state]);
  const section = useMemo(() => sectionOf(solid, plane), [solid, plane]);
  return {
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
