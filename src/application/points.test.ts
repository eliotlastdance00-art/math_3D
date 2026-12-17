import { describe, expect, it } from 'vitest';
import { cut } from '../domain/section';
import { buildSolid } from '../domain/solids';
import { hopPoint, replacePoint, slidePoint, snapDistance, startPoints } from './points';
import { DEFAULT_SPECS, KINDS } from './solids';

describe('snapDistance', () => {
  it.each([
    [6, 2.7, 2.5],
    [6, 2.8, 3],
    [6, -4, 0.5],
    [6, 99, 5.5],
    [7.348, 99, 6.5],
    [1, 0.9, 0.5],
  ])('on an edge of %d, %d becomes %d', (length, distance, expected) => {
    expect(snapDistance(length, distance)).toBe(expected);
  });
});

describe.each(KINDS)('%s', (kind) => {
  const solid = buildSolid(DEFAULT_SPECS[kind]);

  it('starts with three points that give a section', () => {
    expect(cut(solid, startPoints(solid)).ok).toBe(true);
  });

  it('can move every point to every end of its edge and back', () => {
    let points = startPoints(solid);
    for (const index of [0, 1, 2] as const) {
      for (const direction of [1, -1] as const) {
        for (let i = 0; i < 40; i++) points = slidePoint(solid, points, index, direction);
        expect(cut(solid, points).ok).toBe(true);
      }
      expect(points[index].distance).toBe(0.5);
    }
  });

  it('hops to other edges and always keeps a section', () => {
    let points = startPoints(solid);
    const visited = new Set<number>();
    for (let i = 0; i < solid.edges.length; i++) {
      points = hopPoint(solid, points, 0, 1);
      visited.add(points[0].edge);
      expect(cut(solid, points).ok).toBe(true);
    }
    expect(visited.size).toBeGreaterThan(1);
    const before = points[0].edge;
    expect(hopPoint(solid, hopPoint(solid, points, 0, 1), 0, -1)[0].edge).toBe(before);
  });
});

it('refuses a position that gives no section', () => {
  const solid = buildSolid(DEFAULT_SPECS.cube);
  const points = startPoints(solid);
  expect(replacePoint(solid, points, 0, points[1])).toBeNull();
  expect(replacePoint(solid, points, 0, { ...points[0], distance: 1 })?.[0].distance).toBe(1);
});
