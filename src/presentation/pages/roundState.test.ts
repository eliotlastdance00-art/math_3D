import { describe, expect, it } from 'vitest';
import { gammaOf } from '../../domain/roundSolids';
import { clampPlane, planeOf, solidOf, START, withKind, withSize, withTilt, withTask } from './roundState';

describe('round tool state', () => {
  it('starts with the 4 × 8 cone cut at 30°, 3 cm up', () => {
    expect(solidOf(START)).toEqual({ kind: 'cone', r: 4, h: 8 });
    expect(planeOf(START)).toEqual({ tilt: 30, at: 3 });
  });

  it('keeps the plane inside the solid when the solid changes', () => {
    const cylinder = { kind: 'cylinder', r: 4, h: 8 } as const;
    expect(clampPlane({ ...cylinder, h: 5 }, { tilt: 30, at: 8 })).toEqual({ tilt: 30, at: 5 });
    expect(clampPlane(cylinder, { tilt: 90, at: 8 })).toEqual({ tilt: 90, at: 4 });
    expect(clampPlane({ kind: 'sphere', R: 5 }, { tilt: 0, at: 12 })).toEqual({ tilt: 0, at: 10 });
    expect(clampPlane(cylinder, { tilt: 30, at: 2.3 })).toEqual({ tilt: 30, at: 2.5 });
  });

  it('clamps the plane when a size, the kind or the tilt makes its range smaller', () => {
    const high = { ...START, at: 8 };
    expect(withSize(high, 'h', 5).at).toBe(5);
    expect(withTilt(high, 90).at).toBe(4);
    expect(withKind({ ...START, at: 8, R: 3 }, 'sphere').at).toBe(6);
  });

  it('keeps sizes the solids share when the kind changes', () => {
    const cylinder = withKind(withSize(START, 'r', 6), 'cylinder');
    expect(solidOf(cylinder)).toEqual({ kind: 'cylinder', r: 6, h: 8 });
  });

  it('the sphere’s plane is level; the cone’s tilt snaps to γ', () => {
    expect(planeOf(withKind(START, 'sphere')).tilt).toBe(0);
    expect(planeOf(withTilt(START, 63)).tilt).toBe(gammaOf(solidOf(START)));
  });
});

describe('free mode after a task', () => {
  it('takes the task’s solid and plane, and keeps the other solids’ sizes', () => {
    const state = withTask({ ...START, R: 7 }, { kind: 'cylinder', r: 3, h: 12 }, { tilt: 60, at: 6 });
    expect(state).toEqual({ kind: 'cylinder', r: 3, h: 12, R: 7, tilt: 60, at: 6 });
    expect(withTask(START, { kind: 'sphere', R: 13 }, { tilt: 0, at: 18 })).toEqual({ ...START, kind: 'sphere', R: 13, tilt: 0, at: 18 });
  });
});
