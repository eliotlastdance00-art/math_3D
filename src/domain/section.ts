import { at } from './at';
import type { Solid } from './solids';
import { add, cross, dot, mean, sub, unit, type Vec3 } from './vector';

/** Relative to the solid's radius: closer than this counts as touching. */
const TOLERANCE = 1e-9;

export const toleranceOf = (solid: Solid): number => solid.radius * TOLERANCE;

/** A point on an edge, `distance` centimetres from the edge's vertex `a`. */
export interface EdgePoint {
  edge: number;
  distance: number;
}

export interface Section {
  /** Unit normal of the plane. Its direction follows the order of the three points. */
  normal: Vec3;
  /** A point of the plane. */
  origin: Vec3;
  /** Corners in space, anticlockwise seen from the tip of `normal`. */
  polygon: readonly Vec3[];
  /** The same corners in the plane itself: the true shape, centred on zero. */
  flat: readonly { x: number; y: number }[];
  /** `sides[i]` joins corner `i` to the next one. */
  sides: readonly number[];
  /** The solid's faces each side lies on: one, or two when the side is a whole edge. */
  faces: readonly (readonly number[])[];
  area: number;
}

export type NoSection = 'out-of-range' | 'same-edge' | 'same-face';
export type CutResult = { ok: true; section: Section } | { ok: false; reason: NoSection };

/** Builds an edge point measured from the vertex `from` towards `to`. */
export function edgePoint(solid: Solid, from: number, to: number, distance: number): EdgePoint {
  const edge = solid.edges.findIndex(
    ({ a, b }) => (a === from && b === to) || (a === to && b === from),
  );
  if (edge < 0) throw new RangeError(`no edge joins vertices ${from} and ${to}`);
  const { a, length: whole } = at(solid.edges, edge);
  return { edge, distance: a === from ? distance : whole - distance };
}

export function pointAt(solid: Solid, { edge, distance }: EdgePoint): Vec3 {
  const { a, b, length: whole } = at(solid.edges, edge);
  const start = at(solid.vertices, a);
  return add(start, sub(at(solid.vertices, b), start), distance / whole);
}

function problemWith(solid: Solid, points: readonly EdgePoint[]): NoSection | null {
  const tolerance = toleranceOf(solid);
  const inside = ({ edge, distance }: EdgePoint) => {
    const whole = solid.edges[edge]?.length ?? 0;
    return distance > tolerance && distance < whole - tolerance;
  };
  if (!points.every(inside)) return 'out-of-range';
  if (new Set(points.map((p) => p.edge)).size < points.length) return 'same-edge';
  const onFace = (face: number) => points.every((p) => at(solid.edges, p.edge).faces.includes(face));
  if (solid.faces.some((_, face) => onFace(face))) return 'same-face';
  return null;
}

/**
 * Cuts a convex solid with the plane through three edge points.
 *
 * The three points are never on one line: a line meets a convex solid's surface
 * in more than two points only when it lies on a face, and that is `same-face`.
 */
export function cut(solid: Solid, points: readonly [EdgePoint, EdgePoint, EdgePoint]): CutResult {
  const reason = problemWith(solid, points);
  if (reason) return { ok: false, reason };

  const origin = pointAt(solid, points[0]);
  const normal = unit(
    cross(sub(pointAt(solid, points[1]), origin), sub(pointAt(solid, points[2]), origin)),
  );
  return { ok: true, section: measure(normal, origin, corners(solid, normal, origin)) };
}

/** A corner of the section and the solid's faces that meet there. */
interface Corner {
  point: Vec3;
  faces: readonly number[];
}

/** Where the plane meets the edges. A vertex on the plane counts once, not once per edge. */
function corners(solid: Solid, normal: Vec3, origin: Vec3): Corner[] {
  const tolerance = toleranceOf(solid);
  const heights = solid.vertices.map((v) => dot(normal, sub(v, origin)));
  const touched = solid.vertices.flatMap((point, i) => {
    if (Math.abs(at(heights, i)) > tolerance) return [];
    return [{ point, faces: solid.faces.flatMap((face, f) => (face.includes(i) ? [f] : [])) }];
  });
  const crossed = solid.edges.flatMap(({ a, b, faces }) => {
    const [from, to] = [at(heights, a), at(heights, b)];
    const apart = Math.abs(from) > tolerance && Math.abs(to) > tolerance && from * to < 0;
    if (!apart) return [];
    const start = at(solid.vertices, a);
    const point = add(start, sub(at(solid.vertices, b), start), from / (from - to));
    return [{ point, faces }];
  });
  return [...touched, ...crossed];
}

function measure(normal: Vec3, origin: Vec3, found: readonly Corner[]): Section {
  const centre = mean(found.map(({ point }) => point));
  const right = unit(sub(at(found, 0).point, centre));
  const up = cross(normal, right);
  const placed = found
    .map(({ point, faces }) => {
      const x = dot(sub(point, centre), right);
      const y = dot(sub(point, centre), up);
      return { point, faces, x, y, angle: Math.atan2(y, x) };
    })
    .sort((p, q) => p.angle - q.angle);

  const next = (i: number) => at(placed, (i + 1) % placed.length);
  return {
    normal,
    origin,
    polygon: placed.map((p) => p.point),
    flat: placed.map(({ x, y }) => ({ x, y })),
    sides: placed.map((p, i) => Math.hypot(next(i).x - p.x, next(i).y - p.y)),
    faces: placed.map((p, i) => p.faces.filter((face) => next(i).faces.includes(face))),
    area: placed.reduce((sum, p, i) => sum + p.x * next(i).y - next(i).x * p.y, 0) / 2,
  };
}
