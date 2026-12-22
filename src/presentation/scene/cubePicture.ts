/** A point of the unit cube [0, 1]³. */
export type Corner = readonly [number, number, number];
type Flat = readonly [number, number];

export interface CubePicture {
  /** Faces turned to the eye, as SVG point lists. */
  faces: string[];
  edges: { from: Flat; to: Flat; front: boolean }[];
  /** The cut polygon, as an SVG point list. */
  cut: string;
}

const AZIMUTH = (28 * Math.PI) / 180;
const ELEVATION = (24 * Math.PI) / 180;
/** Towards the eye, to the right and up on the screen. */
const EYE = [Math.cos(ELEVATION) * Math.cos(AZIMUTH), Math.cos(ELEVATION) * Math.sin(AZIMUTH), Math.sin(ELEVATION)] as const;
const RIGHT = [-Math.sin(AZIMUTH), Math.cos(AZIMUTH), 0] as const;
const UP = [-Math.sin(ELEVATION) * Math.cos(AZIMUTH), -Math.sin(ELEVATION) * Math.sin(AZIMUTH), Math.cos(ELEVATION)] as const;

const dot = (a: readonly number[], b: readonly number[]) => a.reduce((sum, value, i) => sum + value * b[i]!, 0);

/** Each face: the axis it is square to and the side, 0 or 1. */
const FACES = [0, 1, 2].flatMap((axis) => [0, 1].map((side) => ({ axis, side })));
const isFront = ({ axis, side }: { axis: number; side: number }) => (side === 1 ? 1 : -1) * EYE[axis]! > 0;

function faceCorners(axis: number, side: number): Corner[] {
  const [i, j] = [0, 1, 2].filter((k) => k !== axis) as [number, number];
  return [[0, 0], [1, 0], [1, 1], [0, 1]].map(([a, b]) => {
    const corner = [0, 0, 0];
    corner[axis] = side;
    corner[i] = a!;
    corner[j] = b!;
    return corner as unknown as Corner;
  });
}

/**
 * The unit cube and a cut through it, seen from above and to the right, fitted into a square
 * of `size` with `margin` on every side. Edges behind both of their faces are marked as hidden.
 */
export function cubePicture(cut: readonly Corner[], size: number, margin: number): CubePicture {
  const raw = (p: Corner): Flat => [dot(p, RIGHT), -dot(p, UP)];
  const all: Corner[] = [0, 1].flatMap((x) => [0, 1].flatMap((y) => [0, 1].map((z): Corner => [x, y, z])));
  const xs = all.map((p) => raw(p)[0]);
  const ys = all.map((p) => raw(p)[1]);
  const [minX, minY] = [Math.min(...xs), Math.min(...ys)];
  const scale = (size - 2 * margin) / Math.max(Math.max(...xs) - minX, Math.max(...ys) - minY);
  const offX = (size - (Math.max(...xs) - minX) * scale) / 2;
  const offY = (size - (Math.max(...ys) - minY) * scale) / 2;
  const flat = (p: Corner): Flat => {
    const [x, y] = raw(p);
    return [Number(((x - minX) * scale + offX).toFixed(2)), Number(((y - minY) * scale + offY).toFixed(2))];
  };
  const list = (points: readonly Corner[]) => points.map((p) => flat(p).join(',')).join(' ');

  const edges = all.flatMap((p) =>
    [0, 1, 2]
      .filter((axis) => p[axis] === 0)
      .map((axis) => {
        const q = [...p] as [number, number, number];
        q[axis] = 1;
        // The two faces that meet at this edge are square to the other two axes.
        const front = [0, 1, 2].filter((k) => k !== axis).some((k) => isFront({ axis: k, side: p[k]! }));
        return { from: flat(p), to: flat(q), front };
      }),
  );
  return {
    faces: FACES.filter(isFront).map(({ axis, side }) => list(faceCorners(axis, side))),
    edges,
    cut: list(cut),
  };
}

/** The plane x + y + z = 3/2 meets six edges at their midpoints: a regular hexagon. */
export const HEXAGON: readonly Corner[] = [[1, 0.5, 0], [1, 0, 0.5], [0.5, 0, 1], [0, 0.5, 1], [0, 1, 0.5], [0.5, 1, 0]];
/** A corner cut off: the plane x + y + z = 2.1. */
export const TRIANGLE: readonly Corner[] = [[1, 1, 0.1], [1, 0.1, 1], [0.1, 1, 1]];
