import { describe, expect, it } from 'vitest';
import type { RoundPlane, RoundSolid } from '../../domain/roundSolids';
import { dot, length, mean, sub, type Vec3 } from '../../domain/vector';
import { removedSide, solidMesh, splitMesh, type MeshFace } from './roundMesh';

const cone: RoundSolid = { kind: 'cone', r: 4, h: 8 };
const cylinder: RoundSolid = { kind: 'cylinder', r: 4, h: 8 };
const sphere: RoundSolid = { kind: 'sphere', R: 5 };

/** Area of a flat polygon, from the cross products of its corners (written here again on purpose). */
function areaOf(points: readonly Vec3[]): number {
  let [x, y, z] = [0, 0, 0];
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length] as Vec3;
    x += p[1] * q[2] - p[2] * q[1];
    y += p[2] * q[0] - p[0] * q[2];
    z += p[0] * q[1] - p[1] * q[0];
  });
  return Math.hypot(x, y, z) / 2;
}
const total = (faces: readonly MeshFace[]) => faces.reduce((sum, face) => sum + areaOf(face.points), 0);
const centreOf = (solid: RoundSolid): Vec3 => [0, solid.kind === 'sphere' ? solid.R : solid.h / 2, 0];

describe('the mesh of a round solid', () => {
  it.each<[RoundSolid, number, number]>([
    [cone, Math.PI * 4 * Math.hypot(4, 8) + Math.PI * 16, 0.01],
    [cylinder, 2 * Math.PI * 4 * 8 + 2 * Math.PI * 16, 0.01],
    [sphere, 4 * Math.PI * 25, 0.02],
  ])('%o has nearly the true surface area', (solid, area, share) => {
    expect(Math.abs(total(solidMesh(solid)) - area) / area).toBeLessThan(share);
  });

  it.each([cone, cylinder, sphere])('%o: every normal is a unit vector pointing out', (solid) => {
    for (const { points, normal } of solidMesh(solid)) {
      expect(length(normal)).toBeCloseTo(1, 9);
      expect(dot(normal, sub(mean(points), centreOf(solid)))).toBeGreaterThan(0);
    }
  });
});

describe('the plane splits the mesh', () => {
  it('keeps each side on its side, and loses no area', () => {
    const plane = { tilt: 30, at: 3 };
    const { normal, offset } = removedSide(plane);
    const { kept, removed } = splitMesh(solidMesh(cone), plane);
    for (const face of kept) for (const p of face.points) expect(dot(normal, p)).toBeLessThanOrEqual(offset + 1e-9);
    for (const face of removed) for (const p of face.points) expect(dot(normal, p)).toBeGreaterThanOrEqual(offset - 1e-9);
    const whole = total(solidMesh(cone));
    expect(Math.abs(total(kept) + total(removed) - whole) / whole).toBeLessThan(1e-9);
  });

  it('an upright plane keeps the side with the axis', () => {
    const plane = { tilt: 90, at: 2 };
    expect(removedSide(plane).normal).toEqual([1, 0, 0]);
    const { kept } = splitMesh(solidMesh(cone), plane);
    expect(kept.some((face) => face.points.some(([x]) => x < 0))).toBe(true);
  });

  it.each<[RoundSolid, RoundPlane]>([
    [cylinder, { tilt: 0, at: 0 }],
    [cylinder, { tilt: 0, at: 8 }],
    [cylinder, { tilt: 90, at: 4 }],
    [sphere, { tilt: 0, at: 0 }],
    [sphere, { tilt: 0, at: 5 }],
  ])('%o cut by %o leaves no broken or empty faces', (solid, plane) => {
    const { kept, removed } = splitMesh(solidMesh(solid), plane);
    for (const face of [...kept, ...removed]) {
      expect(face.points.length).toBeGreaterThanOrEqual(3);
      expect(face.points.flat().every(Number.isFinite)).toBe(true);
      expect(areaOf(face.points)).toBeGreaterThan(1e-9);
    }
  });
});
