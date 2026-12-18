import type { Formula } from '../../domain/formula';
import { levelSegments, partialX, partialY, sectionCurve, SQUARE } from '../../domain/surface';
import { scale, unit, type Vec3 } from '../../domain/vector';
import type { SceneLine, ScenePane } from './SurfaceScene';
import { pieces, Z_CLIP, type CutPlane, type SurfaceFrame } from './surfacePicture';

export type Cut = 'level' | 'alongX' | 'alongY';
export const CUTS: readonly Cut[] = ['level', 'alongX', 'alongY'];

export interface CutPlace {
  /** The level of z = C. */
  c: number;
  /** The point A(x₀, y₀) the planes y = y₀ and x = x₀ go through. */
  x0: number;
  y0: number;
}

export interface CutPicture {
  lines: SceneLine[];
  panes: ScenePane[];
  /** A on the surface, when it is defined there. */
  point: Vec3 | null;
  /** Drawn over the surface, as in the book's figure: it often runs under the surface. */
  tangent: [Vec3, Vec3] | null;
  /** f′x or f′y at A: NaN when there is none. */
  slope: number;
  /** Whether z = C meets the surface. */
  meets: boolean;
  /** Null when no cut is drawn. */
  plane: CutPlane | null;
}

const CURVE = { color: 'var(--axis-i)', width: 3.5 };
const PLANE = 'var(--axis-i)';
const EDGE = { color: 'var(--ink-soft)', width: 1.2, dash: '5 5' };
/** Tiles of a cutting plane: small enough to be sorted among the cells of the surface. */
const TILES = 10;
/** Half the drawn length of the tangent, in the book's units. */
const TANGENT_REACH = 1.4;

const inBox = (z: number) => z >= Z_CLIP.min && z <= Z_CLIP.max;

/** A rectangle split into tiles, given by a corner and two sides. */
function plane(corner: Vec3, u: Vec3, v: Vec3): { panes: ScenePane[]; lines: SceneLine[] } {
  const at = (s: number, t: number): Vec3 => [
    corner[0] + u[0] * s + v[0] * t,
    corner[1] + u[1] * s + v[1] * t,
    corner[2] + u[2] * s + v[2] * t,
  ];
  const panes: ScenePane[] = [];
  for (let i = 0; i < TILES; i++) {
    for (let j = 0; j < TILES; j++) {
      const [s0, s1, t0, t1] = [i / TILES, (i + 1) / TILES, j / TILES, (j + 1) / TILES];
      panes.push({ points: [at(s0, t0), at(s1, t0), at(s1, t1), at(s0, t1)], color: PLANE });
    }
  }
  const rim: [Vec3, Vec3][] = [
    [at(0, 0), at(1, 0)],
    [at(1, 0), at(1, 1)],
    [at(1, 1), at(0, 1)],
    [at(0, 1), at(0, 0)],
  ];
  return { panes, lines: rim.flatMap(([a, b]) => pieces(a, b, 12)).map(([a, b]) => ({ a, b, ...EDGE })) };
}

const side = SQUARE.to - SQUARE.from;

/** What a cut adds to the picture: the plane, the curve, and for a derivative the tangent at A. */
export function cutPicture(f: Formula, cut: Cut, { c, x0, y0 }: CutPlace, frame: SurfaceFrame): CutPicture {
  if (cut === 'level') {
    const segments = levelSegments(f, c, SQUARE, 48);
    const floor = frame.zFrom - 0.25;
    const glass = inBox(c) ? plane([SQUARE.from, SQUARE.from, c], [side, 0, 0], [0, side, 0]) : { panes: [], lines: [] };
    const map = plane([SQUARE.from, SQUARE.from, floor], [side, 0, 0], [0, side, 0]).lines;
    const onSurface = inBox(c) ? segments.map(([[ax, ay], [bx, by]]) => ({ a: [ax, ay, c] as Vec3, b: [bx, by, c] as Vec3, ...CURVE })) : [];
    const below = segments.map(([[ax, ay], [bx, by]]) => ({ a: [ax, ay, floor] as Vec3, b: [bx, by, floor] as Vec3, ...CURVE, width: 2.5 }));
    return { lines: [...glass.lines, ...map, ...onSurface, ...below], panes: glass.panes, point: null, tangent: null, slope: NaN, meets: segments.length > 0, plane: { axis: 2, at: c } };
  }
  const along = cut === 'alongX' ? 'x' : 'y';
  const height = frame.zTo - frame.zFrom;
  const glass =
    along === 'x'
      ? plane([SQUARE.from, y0, frame.zFrom], [side, 0, 0], [0, 0, height])
      : plane([x0, SQUARE.from, frame.zFrom], [0, side, 0], [0, 0, height]);
  const curve = sectionCurve(f, along, along === 'x' ? y0 : x0, SQUARE, 96).flatMap((run) =>
    run.slice(1).flatMap((b, i) => {
      const a = run[i]!;
      return inBox(a[2]) && inBox(b[2]) ? [{ a: a as Vec3, b: b as Vec3, ...CURVE }] : [];
    }),
  );
  const z = f(x0, y0);
  const slope = along === 'x' ? partialX(f, x0, y0) : partialY(f, x0, y0);
  const point: Vec3 | null = Number.isFinite(z) && inBox(z) ? [x0, y0, z] : null;
  let tangent: [Vec3, Vec3] | null = null;
  if (point && Number.isFinite(slope)) {
    const direction = scale(unit(along === 'x' ? [1, 0, slope] : [0, 1, slope]), TANGENT_REACH);
    const from: Vec3 = [point[0] - direction[0], point[1] - direction[1], point[2] - direction[2]];
    const to: Vec3 = [point[0] + direction[0], point[1] + direction[1], point[2] + direction[2]];
    tangent = [from, to];
  }
  return {
    lines: [...glass.lines, ...curve],
    panes: glass.panes,
    point,
    tangent,
    slope: point ? slope : NaN,
    meets: true,
    plane: along === 'x' ? { axis: 1, at: y0 } : { axis: 0, at: x0 },
  };
}
