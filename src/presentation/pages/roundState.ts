import { planeRange, snapTilt, type RoundKind, type RoundPlane, type RoundSolid } from '../../domain/roundSolids';

/**
 * What the Aýlanma page holds. Sizes of all three solids are kept, so going to the sphere and back
 * leaves the cone as it was. `tilt` is the slider's whole degree, before the snap to γ.
 */
export interface RoundState {
  kind: RoundKind;
  r: number;
  h: number;
  R: number;
  tilt: number;
  at: number;
}

export type RoundSize = 'r' | 'h' | 'R';

export const START: RoundState = { kind: 'cone', r: 4, h: 8, R: 5, tilt: 30, at: 3 };

/** The plane slider moves in half centimetres. */
const STEP = 0.5;

export function solidOf({ kind, r, h, R }: RoundState): RoundSolid {
  return kind === 'sphere' ? { kind, R } : { kind, r, h };
}

/** The plane's place, moved into the range the solid allows, on the slider's steps. */
export function clampPlane(solid: RoundSolid, { tilt, at }: RoundPlane): RoundPlane {
  const { min, max } = planeRange(solid, tilt);
  return { tilt, at: Math.min(max, Math.max(min, Math.round(at / STEP) * STEP)) };
}

export function planeOf(state: RoundState): RoundPlane {
  const solid = solidOf(state);
  return { tilt: solid.kind === 'sphere' ? 0 : snapTilt(state.tilt, solid), at: state.at };
}

function settled(state: RoundState): RoundState {
  const solid = solidOf(state);
  const tilt = solid.kind === 'sphere' ? 0 : state.tilt;
  return { ...state, at: clampPlane(solid, { tilt, at: state.at }).at };
}

export const withKind = (state: RoundState, kind: RoundKind): RoundState => settled({ ...state, kind });
export const withSize = (state: RoundState, name: RoundSize, value: number): RoundState => settled({ ...state, [name]: value });
export const withTilt = (state: RoundState, tilt: number): RoundState => settled({ ...state, tilt });
export const withAt = (state: RoundState, at: number): RoundState => settled({ ...state, at });

/** Free mode goes on from a task: its solid and plane, the other solids' sizes as they were. */
export function withTask(state: RoundState, solid: RoundSolid, { tilt, at }: RoundPlane): RoundState {
  const sizes = solid.kind === 'sphere' ? { R: solid.R } : { r: solid.r, h: solid.h };
  return { ...state, ...sizes, kind: solid.kind, tilt, at };
}
