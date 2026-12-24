import { describe, expect, it } from 'vitest';
import type { RoundSolid } from '../../domain/roundSolids';
import { sideView } from './roundPicture';

const box = { width: 320, height: 260 };
const cone: RoundSolid = { kind: 'cone', r: 4, h: 8 };

describe('side view', () => {
  it('draws the cone as a triangle standing on its base, apex above the middle', () => {
    const { solid } = sideView(cone, { tilt: 30, at: 3 }, box);
    expect(solid.corners).toHaveLength(3);
    const [left, right, apex] = solid.corners;
    expect(left?.y).toBeCloseTo(right?.y ?? 0, 9);
    expect(apex?.y).toBeLessThan(left?.y ?? 0);
    expect(apex?.x).toBeCloseTo(((left?.x ?? 0) + (right?.x ?? 0)) / 2, 9);
  });

  it('draws the plane at its tilt, up to the right', () => {
    const { plane } = sideView(cone, { tilt: 30, at: 3 }, box);
    const slope = (plane.to.y - plane.from.y) / (plane.to.x - plane.from.x);
    expect(slope).toBeCloseTo(-Math.tan(Math.PI / 6), 9);
  });

  it('marks θ and γ on the cone, neither on the sphere', () => {
    const view = sideView(cone, { tilt: 30, at: 3 }, box);
    expect(view.tilt).not.toBeNull();
    expect(view.gamma).not.toBeNull();
    // At 30° the plane meets the base level far to the left: θ is marked on the axis, against a level line.
    expect(view.tilt?.level?.from.y).toBeCloseTo(view.tilt?.level?.to.y ?? 0, 9);
    expect(sideView(cone, { tilt: 80, at: 1 }, box).tilt?.level).toBeNull();
    const sphere = sideView({ kind: 'sphere', R: 5 }, { tilt: 0, at: 7 }, box);
    expect(sphere.tilt).toBeNull();
    expect(sphere.gamma).toBeNull();
    expect(sphere.plane.from.y).toBeCloseTo(sphere.plane.to.y, 9);
    expect(sideView({ kind: 'cylinder', r: 4, h: 8 }, { tilt: 30, at: 3 }, box).gamma).toBeNull();
  });

  it('draws the part of the plane inside the solid, and the axis through the apex', () => {
    const view = sideView(cone, { tilt: 0, at: 4 }, box, [-2, 2]);
    const [left, right, apex] = view.solid.corners;
    // Halfway up a 4 × 8 cone the radius is 2: the chord runs from side to side.
    expect(view.chord?.from.x).toBeCloseTo(((left?.x ?? 0) + (apex?.x ?? 0)) / 2, 9);
    expect(view.chord?.to.x).toBeCloseTo(((right?.x ?? 0) + (apex?.x ?? 0)) / 2, 9);
    expect(view.axis.from.x).toBeCloseTo(apex?.x ?? 0, 9);
    expect(sideView(cone, { tilt: 0, at: 4 }, box).chord).toBeNull();
  });

  it('stands an upright plane at its distance from the axis', () => {
    const view = sideView(cone, { tilt: 90, at: 2 }, box);
    expect(view.plane.from.x).toBeCloseTo(view.plane.to.x, 9);
    const [left, right] = view.solid.corners;
    const axis = ((left?.x ?? 0) + (right?.x ?? 0)) / 2;
    const scale = ((right?.x ?? 0) - (left?.x ?? 0)) / 8;
    expect(view.plane.from.x).toBeCloseTo(axis + 2 * scale, 9);
  });

  it.each<RoundSolid>([
    { kind: 'cylinder', r: 20, h: 2 },
    { kind: 'cone', r: 2, h: 20 },
  ])('keeps %o inside the box with room to spare', (solid) => {
    for (const { x, y } of sideView(solid, { tilt: 45, at: 1 }, box).solid.corners) {
      expect(x).toBeGreaterThanOrEqual(24);
      expect(x).toBeLessThanOrEqual(box.width - 24);
      expect(y).toBeGreaterThanOrEqual(24);
      expect(y).toBeLessThanOrEqual(box.height - 24);
    }
  });
});
