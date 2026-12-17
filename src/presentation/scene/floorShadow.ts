import { at } from '../../domain/at';
import type { Solid } from '../../domain/solids';
import type { Vec3 } from '../../domain/vector';

/** How far the shadow of a point 1 cm above the floor moves. */
const SLANT = { x: 0.42, z: -0.3 };

/** The outline of the shadow, just under the solid, anticlockwise seen from above. */
export function floorShadow(solid: Solid): Vec3[] {
  const floor = Math.min(...solid.vertices.map((v) => v[1]));
  const cast = solid.vertices
    .map(([x, y, z]) => ({ x: x + (y - floor) * SLANT.x, z: z + (y - floor) * SLANT.z }))
    .sort((p, q) => p.x - q.x || p.z - q.z);
  const outline = [...halfHull(cast), ...halfHull([...cast].reverse())];
  const y = floor - solid.radius * 0.005;
  return outline.map(({ x, z }): Vec3 => [x, y, z]).reverse();
}

/** One side of the convex hull (monotone chain), without its last point. */
function halfHull(points: readonly { x: number; z: number }[]): { x: number; z: number }[] {
  const hull: { x: number; z: number }[] = [];
  for (const p of points) {
    while (hull.length > 1) {
      const [a, b] = [at(hull, hull.length - 2), at(hull, hull.length - 1)];
      if ((b.x - a.x) * (p.z - a.z) - (b.z - a.z) * (p.x - a.x) > 1e-9) break;
      hull.pop();
    }
    hull.push(p);
  }
  return hull.slice(0, -1);
}
