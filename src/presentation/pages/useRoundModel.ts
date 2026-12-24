import { useMemo, useState } from 'react';
import { gammaOf, sectionOf, type RoundKind } from '../../domain/roundSolids';
import { planeOf, solidOf, START, withAt, withKind, withSize, withTilt, type RoundSize } from './roundState';

/** The Aýlanma page's state and the section it gives. */
export function useRoundModel() {
  const [state, setState] = useState(START);
  const solid = useMemo(() => solidOf(state), [state]);
  const plane = useMemo(() => planeOf(state), [state]);
  const section = useMemo(() => sectionOf(solid, plane), [solid, plane]);
  return {
    state,
    solid,
    plane,
    section,
    gamma: gammaOf(solid),
    chooseKind: (kind: RoundKind) => setState((s) => withKind(s, kind)),
    setSize: (name: RoundSize, value: number) => setState((s) => withSize(s, name, value)),
    setTilt: (tilt: number) => setState((s) => withTilt(s, tilt)),
    setAt: (at: number) => setState((s) => withAt(s, at)),
  };
}
