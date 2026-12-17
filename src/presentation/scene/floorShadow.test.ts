import { expect, it } from 'vitest';
import { DEFAULT_SPECS, KINDS } from '../../application/solids';
import { buildSolid } from '../../domain/solids';
import { cross, sub } from '../../domain/vector';
import { floorShadow } from './floorShadow';

it.each(KINDS)('%s casts a convex shadow on the floor, facing up', (kind) => {
  const solid = buildSolid(DEFAULT_SPECS[kind]);
  const floor = Math.min(...solid.vertices.map((v) => v[1]));
  const shadow = floorShadow(solid);
  expect(shadow.length).toBeGreaterThanOrEqual(3);
  shadow.forEach((p, i) => {
    const q = shadow[(i + 1) % shadow.length]!;
    const r = shadow[(i + 2) % shadow.length]!;
    expect(p[1]).toBeLessThan(floor);
    expect(cross(sub(q, p), sub(r, q))[1]).toBeGreaterThan(0);
  });
});
