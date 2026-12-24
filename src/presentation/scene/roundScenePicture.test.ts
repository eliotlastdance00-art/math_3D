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

  it('seen from above: the kept piece, its cut, the plane, then the ghost in front', () => {
    expect(order(picture(cone, { tilt: 30, at: 3 }, above))).toEqual(['kept', 'cut', 'pane', 'removed']);
  });

  it('seen from below: the ghost behind, the plane, the kept piece, and the hidden cut dashed', () => {
    expect(order(picture(cone, { tilt: 30, at: 3 }, below))).toEqual(['removed', 'pane', 'kept', 'hiddenCut']);
  });

  it('edge on to the plane, the kept piece counts as near, so the order does not flicker', () => {
    const plane = { tilt: 0, at: 3 };
    const level: View = { yaw: 0.3, pitch: 0 };
    expect(Math.abs(turn(removedSide(plane).normal, level)[2])).toBeLessThan(1e-12);
    expect(order(picture(cone, plane, level))).toEqual(['removed', 'pane', 'kept', 'hiddenCut']);
  });

  it.each<[RoundSolid, RoundPlane]>([
    [{ kind: 'cylinder', r: 4, h: 8 }, { tilt: 90, at: 4 }],
    [{ kind: 'sphere', R: 5 }, { tilt: 0, at: 0 }],
  ])('%o touched by %o: the plane but no cut', (solid, plane) => {
    const kinds = picture(solid, plane, above).map(({ kind }) => kind);
    expect(kinds).toContain('pane');
    expect(kinds).not.toContain('cut');
    expect(kinds).not.toContain('hiddenCut');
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
