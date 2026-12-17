import { describe, expect, it } from 'vitest';
import { split } from './pieces';
import { cut, edgePoint } from './section';
import { buildSolid, type SolidSpec } from './solids';

function volumes(spec: SolidSpec, list: readonly (readonly [string, string, number])[]): number[] {
  const solid = buildSolid(spec);
  const [p, q, r] = list.map(([from, to, d]) =>
    edgePoint(solid, solid.labels.indexOf(from), solid.labels.indexOf(to), d),
  );
  const result = cut(solid, [p!, q!, r!]);
  if (!result.ok) throw new Error(result.reason);
  const { below, above } = split(solid, result.section);
  return [below.volume, above.volume].sort((a, b) => a - b);
}

const apex = Math.sqrt(54) / 2;

describe('volumes of the two pieces', () => {
  it.each([
    ['cube corner', { kind: 'cube', a: 6 }, [['B', 'A', 2], ['B', 'C', 2], ['B', 'B₁', 2]], 4 / 3, 216 - 4 / 3],
    ['cube in halves', { kind: 'cube', a: 6 }, [['C', 'D', 3], ['B', 'B₁', 3], ['A₁', 'D₁', 3]], 108, 108],
    ['cuboid slab', { kind: 'cuboid', a: 8, b: 5, c: 4 }, [['A', 'A₁', 1], ['B', 'B₁', 1], ['C', 'C₁', 1]], 40, 120],
    ['pyramid top', { kind: 'pyramid', a: 6, h: 6 }, [['S', 'A', apex], ['S', 'B', apex], ['S', 'C', apex]], 9, 63],
    ['tetrahedron top', { kind: 'tetrahedron', a: 6 }, [['S', 'A', 3], ['S', 'B', 3], ['S', 'C', 3]], (9 * Math.SQRT2) / 4, (63 * Math.SQRT2) / 4],
  ] as const)('%s', (_, spec, points, small, large) => {
    const [first, second] = volumes(spec, points);
    expect(first).toBeCloseTo(small, 8);
    expect(second).toBeCloseTo(large, 8);
  });
});
