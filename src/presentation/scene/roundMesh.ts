import type { RoundPlane, RoundSolid } from '../../domain/roundSolids';
import { add, dot, length, mean, scale, sub, type Vec3 } from '../../domain/vector';

/** A flat face of the solid, in the domain's coordinates: y up, the base at y = 0. */
export interface MeshFace {
  points: Vec3[];
  /** Unit, pointing out of the solid. */
  normal: Vec3;
}

/** Segments around the axis. */
export const AROUND = 64;
/** Rings from pole to pole on the sphere. */
export const RINGS = 24;

/** Twice the area vector of a flat polygon (Newell's method). */
function areaVector(points: readonly Vec3[]): Vec3 {
  let sum: Vec3 = [0, 0, 0];
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length] as Vec3;
    sum = add(sum, [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]]);
  });
  return sum;
}

/** A face whose normal points away from `centre`, as it does on a convex solid. */
function faceOf(points: Vec3[], centre: Vec3): MeshFace | null {
  const area = areaVector(points);
  const size = length(area);
  if (size < 2e-9) return null;
  const normal = scale(area, 1 / size);
  return { points, normal: dot(normal, sub(mean(points), centre)) < 0 ? scale(normal, -1) : normal };
}

const ring = (radius: number, y: number): Vec3[] =>
  Array.from({ length: AROUND }, (_, k) => {
    const angle = (2 * Math.PI * k) / AROUND;
    return [radius * Math.cos(angle), y, radius * Math.sin(angle)];
  });

/** Consecutive points that coincide, as at a pole, are one point. */
const distinct = (points: Vec3[]): Vec3[] =>
  points.filter((p, i) => length(sub(p, points[(i + 1) % points.length] as Vec3)) > 1e-12);

export function solidMesh(solid: RoundSolid): MeshFace[] {
  const centre: Vec3 = [0, solid.kind === 'sphere' ? solid.R : solid.h / 2, 0];
  const faces: (MeshFace | null)[] = [];
  const band = (lower: Vec3[], upper: Vec3[]) => {
    for (let k = 0; k < AROUND; k += 1) {
      const next = (k + 1) % AROUND;
      faces.push(faceOf(distinct([lower[k] as Vec3, lower[next] as Vec3, upper[next] as Vec3, upper[k] as Vec3]), centre));
    }
  };

  if (solid.kind === 'sphere') {
    const rings = Array.from({ length: RINGS + 1 }, (_, i) => {
      const latitude = -Math.PI / 2 + (Math.PI * i) / RINGS;
      return ring(solid.R * Math.cos(latitude), solid.R + solid.R * Math.sin(latitude));
    });
    for (let i = 0; i < RINGS; i += 1) band(rings[i] as Vec3[], rings[i + 1] as Vec3[]);
  } else {
    const bottom = ring(solid.r, 0);
    const top = solid.kind === 'cone' ? ring(0, solid.h) : ring(solid.r, solid.h);
    band(bottom, top);
    faces.push(faceOf(bottom, centre));
    if (solid.kind === 'cylinder') faces.push(faceOf(top, centre));
  }
  return faces.filter((face): face is MeshFace => face !== null);
}

/** The plane as normal·p = offset, the normal pointing to the part that is taken away. */
export function removedSide({ tilt, at }: RoundPlane): { normal: Vec3; offset: number } {
  if (tilt >= 90 - 1e-9) return { normal: [1, 0, 0], offset: at };
  const radians = (tilt * Math.PI) / 180;
  return { normal: [-Math.sin(radians), Math.cos(radians), 0], offset: Math.cos(radians) * at };
}

/** The part of a convex polygon where `side(p)` ≤ 0 (Sutherland–Hodgman against one plane). */
function clip(points: readonly Vec3[], side: (p: Vec3) => number): Vec3[] {
  const kept: Vec3[] = [];
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length] as Vec3;
    const [a, b] = [side(p), side(q)];
    if (a <= 0) kept.push(p);
    if ((a < 0 && b > 0) || (a > 0 && b < 0)) kept.push(add(p, sub(q, p), a / (a - b)));
  });
  return distinct(kept);
}

export function splitMesh(faces: readonly MeshFace[], plane: RoundPlane): { kept: MeshFace[]; removed: MeshFace[] } {
  const { normal, offset } = removedSide(plane);
  const below = (p: Vec3) => dot(normal, p) - offset;
  const part = (side: (p: Vec3) => number) =>
    faces.flatMap(({ points, normal: outward }) => {
      const piece = clip(points, side);
      return piece.length >= 3 && length(areaVector(piece)) > 2e-9 ? [{ points: piece, normal: outward }] : [];
    });
  return { kept: part(below), removed: part((p) => -below(p)) };
}
