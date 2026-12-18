import type { Grid } from '../../domain/surface';
import { cross, mean, scale, sub, unit, type Vec3 } from '../../domain/vector';
import { toScene } from './matrixPicture';
import { turn, type View } from './view';

/** The surface is cut off above and below, as in a clipping box: 1/x and x² + y² stay readable. */
export const Z_CLIP = { min: -4, max: 4 } as const;
/** The axes reach a little past the square x, y ∈ [−2; 2]. */
export const AXIS_REACH = 2.6;

export interface SurfaceFrame {
  /** In the book's coordinates, z up. */
  centre: Vec3;
  /** Holds everything drawn, whichever way the picture is turned. */
  radius: number;
  zFrom: number;
  zTo: number;
}

/** Fixed for one function, so the picture does not zoom while a cut moves. */
export function surfaceFrame({ z }: Grid): SurfaceFrame {
  const values = z.flat().filter(Number.isFinite);
  const low = values.length ? Math.max(Z_CLIP.min, Math.min(...values)) : -1;
  const high = values.length ? Math.min(Z_CLIP.max, Math.max(...values)) : 1;
  // The origin is always in the picture: the axes go through it.
  const [zFrom, zTo] = [Math.min(low, 0), Math.max(high, 0)];
  const half = (zTo - zFrom) / 2 + 0.6;
  return { centre: [0, 0, (zFrom + zTo) / 2], radius: Math.hypot(AXIS_REACH, AXIS_REACH, half), zFrom, zTo };
}

/** How far towards the viewer a point is: larger is nearer. */
export const nearness = (p: Vec3, view: View): number => turn(toScene(p), view)[2];

export interface SurfaceFace {
  /** In the book's coordinates. */
  points: Vec3[];
  /** Upward unit normal, in the book's coordinates. */
  normal: Vec3;
  /** Whether the viewer sees the upper side. */
  isTop: boolean;
  depth: number;
  /** On the viewer's side of the cutting plane: drawn faintly, so the cut stays in sight. */
  isFaded: boolean;
}

/** A cutting plane x = at, y = at or z = at (axis 0, 1 or 2). */
export interface CutPlane {
  axis: 0 | 1 | 2;
  at: number;
}

/** Keeps the part of a polygon on one side of the plane where coordinate `axis` = level. */
function clip(points: Vec3[], axis: 0 | 1 | 2, level: number, keepBelow: boolean): Vec3[] {
  const inside = (p: Vec3) => (keepBelow ? p[axis] <= level : p[axis] >= level);
  const kept: Vec3[] = [];
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length]!;
    if (inside(p)) kept.push(p);
    if (inside(p) !== inside(q)) {
      const t = (level - p[axis]) / (q[axis] - p[axis]);
      kept.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t]);
    }
  });
  return kept;
}

/**
 * The cells of the surface as polygons, cut to the clipping box. A cell with a corner where
 * the function is not defined is left out, so no false surface is drawn across a gap.
 */
export function surfaceFaces({ xs, z }: Grid, view: View, cut: CutPlane | null = null): SurfaceFace[] {
  const faces: SurfaceFace[] = [];
  // Which side of the cutting plane the viewer is on.
  const unitAxis = (axis: 0 | 1 | 2): Vec3 => [axis === 0 ? 1 : 0, axis === 1 ? 1 : 0, axis === 2 ? 1 : 0];
  const viewerAbove = cut ? nearness(unitAxis(cut.axis), view) > 0 : false;
  for (let row = 0; row + 1 < xs.length; row++) {
    for (let col = 0; col + 1 < xs.length; col++) {
      const [x0, x1, y0, y1] = [xs[col]!, xs[col + 1]!, xs[row]!, xs[row + 1]!];
      // Anticlockwise seen from above.
      const corners: Vec3[] = [
        [x0, y0, z[row]![col]!],
        [x1, y0, z[row]![col + 1]!],
        [x1, y1, z[row + 1]![col + 1]!],
        [x0, y1, z[row + 1]![col]!],
      ];
      if (corners.some((p) => !Number.isFinite(p[2]))) continue;
      const points = clip(clip(corners, 2, Z_CLIP.max, true), 2, Z_CLIP.min, false);
      if (points.length < 3) continue;
      const normal = unit(cross(sub(corners[2]!, corners[0]!), sub(corners[3]!, corners[1]!)));
      const isTop = nearness(normal, view) > 0;
      const parts = cut
        ? [
            { points: clip(points, cut.axis, cut.at, true), isFaded: !viewerAbove },
            { points: clip(points, cut.axis, cut.at, false), isFaded: viewerAbove },
          ]
        : [{ points, isFaded: false }];
      for (const part of parts) {
        if (part.points.length < 3) continue;
        faces.push({ points: part.points, normal, isTop, depth: nearness(mean(part.points), view), isFaded: part.isFaded });
      }
    }
  }
  return faces;
}

/** The axis of the book's x, y or z, end to end. */
export function axisEnds(axis: 0 | 1 | 2, frame: SurfaceFrame): [Vec3, Vec3] {
  const along = (value: number): Vec3 => [axis === 0 ? value : 0, axis === 1 ? value : 0, axis === 2 ? value : 0];
  return axis === 2 ? [along(frame.zFrom - 0.4), along(frame.zTo + 0.6)] : [along(-AXIS_REACH), along(AXIS_REACH)];
}

/** A line split into short pieces, so that each piece can be hidden by the surface or not. */
export function pieces(a: Vec3, b: Vec3, count: number): [Vec3, Vec3][] {
  const at = (t: number): Vec3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  return Array.from({ length: count }, (_, i) => [at(i / count), at((i + 1) / count)]);
}

export const midpoint = (a: Vec3, b: Vec3): Vec3 => scale([a[0] + b[0], a[1] + b[1], a[2] + b[2]], 0.5);
