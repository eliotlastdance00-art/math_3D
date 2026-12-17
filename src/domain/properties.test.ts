import { expect, it } from 'vitest';
import { split, surfaceVolume } from './pieces';
import { cut, pointAt, toleranceOf, type EdgePoint } from './section';
import { buildSolid, type Solid, type SolidSpec } from './solids';
import { add, cross, dot, length, sub, type Vec3 } from './vector';

/** Repeatable random numbers (mulberry32), so a failure can be replayed. */
function random(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const MOST_SIDES = { cube: 6, cuboid: 6, prism: 5, pyramid: 5, tetrahedron: 4 } as const;

function specs(next: () => number): SolidSpec[] {
  const size = () => 2 + Math.floor(next() * 19);
  return [
    { kind: 'cube', a: size() },
    { kind: 'cuboid', a: size(), b: size(), c: size() },
    { kind: 'prism', a: size(), h: size() },
    { kind: 'pyramid', a: size(), h: size() },
    { kind: 'tetrahedron', a: size() },
  ];
}

function distanceToNearestEdge(solid: Solid, p: Vec3): number {
  return Math.min(
    ...solid.edges.map((edge) => {
      const a = solid.vertices[edge.a]!;
      const along = sub(solid.vertices[edge.b]!, a);
      const t = Math.min(1, Math.max(0, dot(sub(p, a), along) / dot(along, along)));
      return length(sub(p, add(a, along, t)));
    }),
  );
}

/** Half the length of Σ pᵢ × pᵢ₊₁: needs no plane coordinates, so it checks `area` independently. */
function areaInSpace(polygon: readonly Vec3[]): number {
  const total = polygon.reduce<Vec3>(
    (sum, p, i) => add(sum, cross(p, polygon[(i + 1) % polygon.length]!)),
    [0, 0, 0],
  );
  return length(total) / 2;
}

it('holds for thousands of random sections', { timeout: 30_000 }, () => {
  const next = random(20261217);
  const most: Record<string, number> = {};
  let checked = 0;
  let throughEdge = 0;

  for (let round = 0; round < 40; round++) {
    for (const spec of specs(next)) {
      const solid = buildSolid(spec);
      const tiny = solid.radius * 1e-7;
      const touching = toleranceOf(solid);
      for (let i = 0; i < 60; i++) {
        const point = (): EdgePoint => {
          const edge = Math.floor(next() * solid.edges.length);
          // Every fifth point sits very close to a vertex.
          const share = next() < 0.2 ? 0.0005 : 0.01 + next() * 0.98;
          return { edge, distance: solid.edges[edge]!.length * share };
        };
        const points = [point(), point(), point()] as const;
        const result = cut(solid, points);
        if (!result.ok) {
          expect(['same-edge', 'same-face']).toContain(result.reason);
          continue;
        }
        checked++;
        const { polygon, sides, faces, normal, origin, area } = result.section;
        const where = JSON.stringify({ spec, points });
        const height = (p: Vec3) => dot(normal, sub(p, origin));

        // One side for every face the plane goes through, and one for every edge it contains.
        const crossed = solid.faces.filter((face) => {
          const heights = face.map((v) => height(solid.vertices[v]!));
          return Math.min(...heights) < -touching && Math.max(...heights) > touching;
        });
        const contained = solid.edges.filter((edge) =>
          [edge.a, edge.b].every((v) => Math.abs(height(solid.vertices[v]!)) <= touching),
        );
        if (contained.length > 0) throughEdge++;
        expect(sides.length, where).toBe(crossed.length + contained.length);
        expect(polygon.length, where).toBe(sides.length);
        most[spec.kind] = Math.max(most[spec.kind] ?? 0, sides.length);

        // The plane leaves at most one side on a face: this is what the page tells the learner.
        expect(faces.every((on) => on.length > 0), where).toBe(true);
        expect(new Set(faces.flat()).size, where).toBe(faces.flat().length);
        faces.forEach((on, j) => {
          const ends = [polygon[j]!, polygon[(j + 1) % polygon.length]!];
          for (const face of on) {
            const corner = solid.vertices[solid.faces[face]![0]!]!;
            for (const p of ends) {
              expect(Math.abs(dot(solid.faceNormals[face]!, sub(p, corner))), where).toBeLessThan(tiny);
            }
          }
        });

        // P, Q, R and every corner lie on the plane, and the corners on edges of the solid.
        for (const p of points) expect(Math.abs(height(pointAt(solid, p))), where).toBeLessThan(tiny);
        for (const p of polygon) {
          expect(Math.abs(height(p)), where).toBeLessThan(tiny);
          expect(distanceToNearestEdge(solid, p), where).toBeLessThan(tiny);
        }

        // Corners go round in one direction: the polygon is convex and not self-crossing.
        polygon.forEach((p, j) => {
          const q = polygon[(j + 1) % polygon.length]!;
          const r = polygon[(j + 2) % polygon.length]!;
          expect(dot(cross(sub(q, p), sub(r, q)), normal), where).toBeGreaterThan(0);
        });

        expect(Math.abs(areaInSpace(polygon) - area) / area, where).toBeLessThan(1e-6);

        // Nothing is lost in the cut, and each piece is a closed surface:
        // only then does its volume not depend on the point it is measured from.
        const { below, above } = split(solid, result.section);
        expect(below.volume, where).toBeGreaterThan(0);
        expect(above.volume, where).toBeGreaterThan(0);
        expect(Math.abs(below.volume + above.volume - solid.volume) / solid.volume, where).toBeLessThan(1e-9);
        for (const piece of [below, above]) {
          const moved = surfaceVolume(piece.faces, [31, -17, 23]);
          expect(Math.abs(moved - piece.volume) / solid.volume, where).toBeLessThan(1e-9);
        }
      }
    }
  }

  expect(most).toEqual(MOST_SIDES);
  expect(checked).toBeGreaterThan(6000);
  expect(throughEdge).toBeGreaterThan(0);
});
