import { at } from './at';
import { toleranceOf, type Section } from './section';
import type { Solid } from './solids';
import { add, cross, dot, scale, sub, type Vec3 } from './vector';

export interface PieceFace {
  /** Anticlockwise seen from outside the piece. */
  points: readonly Vec3[];
  normal: Vec3;
  /** The fresh face made by the cut. */
  isCut: boolean;
}

export interface Piece {
  faces: readonly PieceFace[];
  volume: number;
}

/** `above` is the piece on the side the section's normal points to. */
export function split(solid: Solid, section: Section): { below: Piece; above: Piece } {
  return { below: pieceOn(-1, solid, section), above: pieceOn(1, solid, section) };
}

function pieceOn(side: -1 | 1, solid: Solid, section: Section): Piece {
  const tolerance = toleranceOf(solid);
  const depth = (p: Vec3) => side * dot(section.normal, sub(p, section.origin));

  const kept = solid.faces.flatMap((face, f): PieceFace[] => {
    const points = face.flatMap((vertex, i) => {
      const from = at(solid.vertices, vertex);
      const to = at(solid.vertices, at(face, (i + 1) % face.length));
      const [d, e] = [depth(from), depth(to)];
      const crosses = Math.abs(d) > tolerance && Math.abs(e) > tolerance && d * e < 0;
      return [
        ...(d >= -tolerance ? [from] : []),
        ...(crosses ? [add(from, sub(to, from), d / (d - e))] : []),
      ];
    });
    // Fewer than three points: the plane only touches this face.
    return points.length < 3 ? [] : [{ points, normal: at(solid.faceNormals, f), isCut: false }];
  });

  const cutFace: PieceFace = {
    points: side === -1 ? section.polygon : [...section.polygon].reverse(),
    normal: scale(section.normal, -side),
    isCut: true,
  };
  const faces = [...kept, cutFace];
  return { faces, volume: surfaceVolume(faces) };
}

/**
 * Volume inside a closed surface: the sum of signed tetrahedra seen from `from`.
 * For a closed surface the choice of `from` does not matter.
 */
export function surfaceVolume(faces: readonly PieceFace[], from: Vec3 = [0, 0, 0]): number {
  let total = 0;
  for (const { points } of faces) {
    const first = sub(at(points, 0), from);
    for (let i = 1; i < points.length - 1; i++) {
      total += dot(first, cross(sub(at(points, i), from), sub(at(points, i + 1), from)));
    }
  }
  return total / 6;
}
