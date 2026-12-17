import { describe, expect, it } from 'vitest';
import { startPoints } from '../../application/points';
import { DEFAULT_SPECS, KINDS } from '../../application/solids';
import { pointAt } from '../../domain/section';
import { buildSolid } from '../../domain/solids';
import { isEdgeVisible, nearestEdgePoints, scaleFor, startView, toScreen, turn, turnBy, viewOfCut } from './view';

const size = { width: 700, height: 500 };

it('turns the way three.js does: first about the vertical axis, then towards the viewer', () => {
  const [x, y, z] = turn([1, 0, 0], { yaw: Math.PI / 2, pitch: 0 });
  expect([x, y, z].map((v) => Math.round(v * 1e9) / 1e9)).toEqual([0, 0, -1]);
  const up = turn([0, 1, 0], { yaw: 0, pitch: Math.PI / 2 });
  expect(up.map((v) => Math.round(v * 1e9) / 1e9)).toEqual([0, 0, 1]);
});

it('never tips the solid over', () => {
  const view = { yaw: 0, pitch: 0.4 };
  expect(turnBy(view, 0, 100000).pitch).toBeLessThan(Math.PI / 2);
  expect(turnBy(view, 0, -100000).pitch).toBeGreaterThan(-Math.PI / 2);
});

it.each([
  ['cube', 9, 3],
  ['cuboid', 9, 3],
  ['prism', 8, 1],
  ['pyramid', 5, 3],
  ['tetrahedron', 5, 1],
] as const)('%s opens with %d visible and %d hidden edges', (kind, visible, hidden) => {
  const solid = buildSolid(DEFAULT_SPECS[kind]);
  const seen = solid.edges.filter((edge) => isEdgeVisible(solid, edge, startView(kind)));
  expect([seen.length, solid.edges.length - seen.length]).toEqual([visible, hidden]);
});

it('turns every possible cut towards the viewer', () => {
  for (let up = -1; up <= 1; up += 0.1) {
    for (let around = 0; around < 6.3; around += 0.2) {
      const flat = Math.sqrt(Math.max(0, 1 - up * up));
      const normal = [flat * Math.cos(around), up, flat * Math.sin(around)] as const;
      const { view, facing } = viewOfCut(normal, { yaw: -0.5, pitch: 0.48 });
      expect(turn(facing, view)[2]).toBeGreaterThan(0.4);
    }
  }
});

describe.each(KINDS)('%s', (kind) => {
  const solid = buildSolid(DEFAULT_SPECS[kind]);
  const view = startView(kind);
  const scale = scaleFor(solid, size);

  it('fits the stage from every side', () => {
    for (let yaw = 0; yaw < 6.3; yaw += 0.3) {
      for (const v of solid.vertices) {
        const p = toScreen(v, { yaw, pitch: 0.5 }, scale, size);
        expect(p.x).toBeGreaterThan(0);
        expect(p.x).toBeLessThan(size.width);
        expect(p.y).toBeGreaterThan(0);
        expect(p.y).toBeLessThan(size.height);
      }
    }
  });

  it('finds the point under the cursor again', () => {
    for (const point of startPoints(solid)) {
      const cursor = toScreen(pointAt(solid, point), view, scale, size);
      const [first] = nearestEdgePoints(solid, cursor, point.edge, view, scale, size);
      expect(first?.edge).toBe(point.edge);
      expect(first?.distance).toBeCloseTo(point.distance, 6);
    }
  });
});
