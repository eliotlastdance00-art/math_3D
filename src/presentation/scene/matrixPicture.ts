import { apply, determinant, IDENTITY, type Matrix3 } from '../../domain/matrix';
import { cross, length, scale, sub, unit, type Vec3 } from '../../domain/vector';
import { turn, type Size, type View } from './view';

/**
 * Textbook axes to scene axes. In the book z points up and x towards the reader [2, p. 181];
 * the scene has y up and z towards the viewer. A cyclic swap, so right stays right-handed.
 */
export const toScene = ([x, y, z]: Vec3): Vec3 => [y, z, x];

/** The unit cube on i, j, k: vertex n has the bits of n as its x, y, z. */
const vertices: Vec3[] = Array.from({ length: 8 }, (_, n) => [n & 1, (n >> 1) & 1, (n >> 2) & 1]);
/** Anticlockwise seen from outside. */
const faces = [
  [0, 2, 3, 1],
  [4, 5, 7, 6],
  [0, 1, 5, 4],
  [2, 6, 7, 3],
  [0, 4, 6, 2],
  [1, 3, 7, 5],
];
const edges = vertices.flatMap((_, a) =>
  [1, 2, 4].filter((bit) => !(a & bit)).map((bit) => {
    const b = a | bit;
    return { a, b, faces: faces.flatMap((face, i) => (face.includes(a) && face.includes(b) ? [i] : [])) };
  }),
);
export const CUBE = { vertices, faces, edges } as const;

/** Below this |det| the cube is drawn flat. The animation passes through small values. */
const FLAT = 1e-6;
const ORIGIN: Vec3 = [0, 0, 0];

export interface CubeFace {
  points: Vec3[];
  /** Outward, in scene coordinates. */
  normal: Vec3;
  isFront: boolean;
}
export interface CubeEdge {
  a: Vec3;
  b: Vec3;
  isVisible: boolean;
}
export interface CubePicture {
  vertices: Vec3[];
  faces: CubeFace[];
  edges: CubeEdge[];
  isFlat: boolean;
  /** det < 0: the faces in front show their inner side. */
  showsInside: boolean;
}

/** The cube after `m`, in scene coordinates, with what the viewer sees of it. */
export function cubeAfter(m: Matrix3, view: View): CubePicture {
  const moved = vertices.map((v) => toScene(apply(m, v)));
  const det = determinant(m);
  const isFlat = Math.abs(det) < FLAT;
  const at = (i: number) => moved[i] ?? ORIGIN;
  const cubeFaces = faces.map((face): CubeFace => {
    const points = face.map(at);
    const [p, q, r] = [points[0] ?? ORIGIN, points[1] ?? ORIGIN, points[2] ?? ORIGIN];
    const winding = cross(sub(q, p), sub(r, p));
    // A mirror turns the winding round: the outward side is then the other one.
    const normal = isFlat || length(winding) === 0 ? ORIGIN : unit(scale(winding, Math.sign(det)));
    return { points, normal, isFront: !isFlat && turn(normal, view)[2] > 0 };
  });
  return {
    vertices: moved,
    faces: cubeFaces,
    edges: edges.map(({ a, b, faces: around }) => ({
      a: at(a),
      b: at(b),
      isVisible: isFlat || around.some((i) => cubeFaces[i]?.isFront),
    })),
    isFlat,
    showsInside: !isFlat && det < 0,
  };
}

export interface Frame {
  centre: Vec3;
  /** Holds everything drawn, whichever way the picture is turned. */
  radius: number;
  /** Length of each axis on both sides of the origin. */
  axis: number;
}

/** Fixed for one matrix, so the picture does not zoom while the animation runs. */
export function frameFor(m: Matrix3): Frame {
  const corners = [IDENTITY, m].flatMap((matrix) => vertices.map((v) => apply(matrix, v)));
  const reach = Math.max(...corners.flatMap((p) => p.map(Math.abs)));
  const axis = Math.max(1.6, reach * 1.2);
  return { centre: [0, 0, 0], radius: Math.max(axis, ...corners.map(length)), axis };
}

/** Between two frames, for stepping back before the cube changes. */
export function between(a: Frame, b: Frame, t: number): Frame {
  const mix = (from: number, to: number) => from + (to - from) * t;
  return { centre: a.centre, radius: mix(a.radius, b.radius), axis: mix(a.axis, b.axis) };
}

/** The share of the picture's side the frame's radius takes, on the screen and on paper. */
export const scaleFor = (frame: Frame, { width, height }: Size): number => (Math.min(width, height) * 0.44) / frame.radius;
