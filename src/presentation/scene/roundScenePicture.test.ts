import { describe, expect, it } from 'vitest';
import { sectionOf, type RoundPlane, type RoundSolid } from '../../domain/roundSolids';
import { removedSide, solidMesh, splitMesh } from './roundMesh';
import { roundScenePicture, sceneRadius, type Mark } from './roundScenePicture';
import { turn, type View } from './view';

const cone: RoundSolid = { kind: 'cone', r: 4, h: 8 };
const above: View = { yaw: -0.6, pitch: 0.42 };
const below: View = { yaw: -0.6, pitch: -0.8 };

const picture = (solid: RoundSolid, plane: RoundPlane, view: View) =>
  roundScenePicture(solid, plane, sectionOf(solid, plane), view);

/** The kinds in drawing order, with runs of faces counted once. */
const order = (marks: readonly Mark[]) => marks.map(({ kind }) => kind).filter((kind, i, all) => kind !== all[i - 1]);

describe('the 3D picture', () => {
  it('holds only the faces turned to the viewer', () => {
    const plane = { tilt: 30, at: 3 };
    const marks = picture(cone, plane, above);
    const { kept, removed } = splitMesh(solidMesh(cone), plane);
    const front = (faces: typeof kept) => faces.filter(({ normal }) => turn(normal, above)[2] > 0).length;
    expect(marks.filter(({ kind }) => kind === 'kept')).toHaveLength(front(kept));
    expect(marks.filter(({ kind }) => kind === 'removed')).toHaveLength(front(removed));
    for (const mark of marks) if (mark.kind === 'kept' || mark.kind === 'removed') expect(turn(mark.normal, above)[2]).toBeGreaterThan(0);
  });

  it('before a guess, the whole solid and the plane: no cut, no ghost, nothing that draws the curve', () => {
    const plane = { tilt: 30, at: 3 };
    const marks = roundScenePicture(cone, plane, sectionOf(cone, plane), above, true);
    expect(order(marks)).toEqual(['kept', 'pane']);
    const front = solidMesh(cone).filter(({ normal }) => turn(normal, above)[2] > 0);
    expect(marks.filter(({ kind }) => kind === 'kept')).toHaveLength(front.length);
  });

  it('seen from above: the kept piece, the plane, the ghost, and the cut on top, so nothing dims it', () => {
    expect(order(picture(cone, { tilt: 30, at: 3 }, above))).toEqual(['kept', 'pane', 'removed', 'cut']);
  });

  it('seen from below, the piece above the plane is the far one: it stays, and its cut faces the viewer', () => {
    const plane = { tilt: 30, at: 3 };
    const marks = picture(cone, plane, below);
    expect(order(marks)).toEqual(['kept', 'pane', 'removed', 'cut']);
    const { normal, offset } = removedSide(plane);
    const middle = [0, 4, 0] as const;
    for (const mark of marks) {
      if (mark.kind !== 'kept') continue;
      for (const p of mark.points) expect(normal[0] * (p[0] + middle[0]) + normal[1] * (p[1] + middle[1])).toBeGreaterThanOrEqual(offset - 1e-9);
    }
  });

  it('edge on to the plane, the piece below stays, so the picture does not flicker', () => {
    const plane = { tilt: 0, at: 3 };
    const level: View = { yaw: 0.3, pitch: 0 };
    expect(Math.abs(turn(removedSide(plane).normal, level)[2])).toBeLessThan(1e-12);
    expect(order(picture(cone, plane, level))).toEqual(['kept', 'pane', 'removed', 'cut']);
    // A hair to either side, the same piece stays: all its points are below the plane (y ≤ 3, centred: ≤ −1).
    for (const pitch of [1e-15, -1e-15]) {
      const kept = picture(cone, plane, { yaw: 0.3, pitch }).filter(({ kind }) => kind === 'kept');
      expect(kept.every(({ points }) => points.every(([, y]) => y <= -1 + 1e-9))).toBe(true);
    }
  });

  it.each<[RoundSolid, RoundPlane]>([
    [{ kind: 'cylinder', r: 4, h: 8 }, { tilt: 90, at: 4 }],
    [{ kind: 'sphere', R: 5 }, { tilt: 0, at: 0 }],
  ])('%o touched by %o: the plane but no cut', (solid, plane) => {
    const kinds = picture(solid, plane, above).map(({ kind }) => kind);
    expect(kinds).toContain('pane');
    expect(kinds).not.toContain('cut');
  });

  it('is centred on the middle of the solid, and the radius reaches every corner', () => {
    const radius = sceneRadius(cone);
    expect(radius).toBeCloseTo(Math.hypot(4, 4), 9);
    for (const mark of picture(cone, { tilt: 30, at: 3 }, above)) {
      if (mark.kind === 'pane') continue;
      for (const p of mark.points) expect(Math.hypot(...p)).toBeLessThanOrEqual(radius + 1e-9);
    }
  });
});
