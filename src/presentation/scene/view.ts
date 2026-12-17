import { at } from '../../domain/at';
import type { EdgePoint } from '../../domain/section';
import type { Edge, Solid, SolidKind } from '../../domain/solids';
import { scale, type Vec3 } from '../../domain/vector';

/** How the solid is turned, in radians. Matches a three.js Euler `[pitch, yaw, 0]`. */
export interface View {
  yaw: number;
  pitch: number;
}
export interface Size {
  width: number;
  height: number;
}
export interface ScreenPoint {
  x: number;
  y: number;
}

const RADIANS_PER_PIXEL = 0.009;
const PITCH = { min: -1.2, max: 1.35 };

/** The triangular solids look flat from the angle that suits the others. */
export function startView(kind: SolidKind): View {
  const triangular = kind === 'prism' || kind === 'tetrahedron';
  return { yaw: triangular ? 0.25 : -0.5, pitch: 0.48 };
}

export function turnBy(view: View, dx: number, dy: number): View {
  const pitch = view.pitch + dy * RADIANS_PER_PIXEL;
  return {
    yaw: view.yaw + dx * RADIANS_PER_PIXEL,
    pitch: Math.max(PITCH.min, Math.min(PITCH.max, pitch)),
  };
}

/** To viewer coordinates: x right, y up, z towards the viewer. */
export function turn([x, y, z]: Vec3, { yaw, pitch }: View): Vec3 {
  const side = x * Math.cos(yaw) + z * Math.sin(yaw);
  const depth = -x * Math.sin(yaw) + z * Math.cos(yaw);
  return [
    side,
    y * Math.cos(pitch) - depth * Math.sin(pitch),
    y * Math.sin(pitch) + depth * Math.cos(pitch),
  ];
}

/** How squarely the fresh face must look at the viewer, from 0 (edge on) to 1. */
const CUT_FACING = 0.45;

/**
 * The smallest turn after which the cut is clearly seen. `facing` is the direction
 * the cut face of the piece that stays looks in: the plane's normal or its opposite.
 */
export function viewOfCut(normal: Vec3, view: View): { view: View; facing: Vec3 } {
  const pitch = 0.5;
  const options = [normal, scale(normal, -1)].flatMap((facing) =>
    Array.from({ length: 63 }, (_, i) => {
      const turned = (i - 31) / 10;
      const next = { yaw: view.yaw + turned, pitch };
      const missing = Math.max(0, CUT_FACING - turn(facing, next)[2]);
      return { view: next, facing, cost: Math.abs(turned) + missing * 100 };
    }),
  );
  return options.reduce((best, option) => (option.cost < best.cost ? option : best));
}

/** Pixels per centimetre: the solid fits whichever way it is turned, with room for the sizes. */
export const scaleFor = (solid: Solid, { width, height }: Size): number =>
  (Math.min(width, height) * 0.42) / solid.radius;

export function toScreen(point: Vec3, view: View, scale: number, { width, height }: Size): ScreenPoint {
  const [x, y] = turn(point, view);
  return { x: width / 2 + x * scale, y: height / 2 - y * scale };
}

export const isFaceVisible = (solid: Solid, face: number, view: View): boolean =>
  turn(at(solid.faceNormals, face), view)[2] > 0;

/** An edge of a convex solid is hidden exactly when both its faces look away. */
export const isEdgeVisible = (solid: Solid, edge: Edge, view: View): boolean =>
  edge.faces.some((face) => isFaceVisible(solid, face, view));

/** In pixels: prefer an edge in front, and do not leave the current edge too easily. */
const HIDDEN_PENALTY = 12;
const CURRENT_BONUS = 10;

/** For every edge the point closest to the cursor, best edge first. */
export function nearestEdgePoints(
  solid: Solid,
  cursor: ScreenPoint,
  currentEdge: number,
  view: View,
  scale: number,
  size: Size,
): EdgePoint[] {
  return solid.edges
    .map((edge, index) => {
      const a = toScreen(at(solid.vertices, edge.a), view, scale, size);
      const b = toScreen(at(solid.vertices, edge.b), view, scale, size);
      const [dx, dy] = [b.x - a.x, b.y - a.y];
      const along = ((cursor.x - a.x) * dx + (cursor.y - a.y) * dy) / (dx * dx + dy * dy || 1);
      const share = Math.max(0, Math.min(1, along));
      const gap = Math.hypot(a.x + dx * share - cursor.x, a.y + dy * share - cursor.y);
      const visible = isEdgeVisible(solid, edge, view);
      const rank = gap + (visible ? 0 : HIDDEN_PENALTY) - (index === currentEdge ? CURRENT_BONUS : 0);
      return { edge: index, distance: share * edge.length, rank };
    })
    .sort((p, q) => p.rank - q.rank)
    .map(({ edge, distance }) => ({ edge, distance }));
}
