import { at } from '../../domain/at';
import type { Piece } from '../../domain/pieces';
import { dot, unit, type Vec3 } from '../../domain/vector';
import { turn, type View } from './view';

/** What the WebGL scene and its flat stand-in must do alike. */

export type Segment = readonly [Vec3, Vec3];

/** In pixels. */
export const WIDTH = { edge: 2.5, hidden: 2, cut: 4 } as const;
export const DASH = 5;

/** How far the removed piece goes, as a share of the solid's radius. */
export const FULL_GAP = 0.36;

/** The removed piece ends as a faint shape, so the cut behind it stays clear. */
const GHOST_OPACITY = 0.07;
export const removedOpacity = (gap: number): number => 1 - (1 - GHOST_OPACITY) * Math.min(1, gap * 1.6);

/** The light stays with the viewer: from the upper left. */
const LIGHT = unit([-0.45, 0.75, 0.5]);
/** How light a face is, from 0 to 1. */
export const lightOn = (normal: Vec3, view: View): number => Math.max(0, dot(turn(normal, view), LIGHT));

export const loop = (points: readonly Vec3[]): Segment[] =>
  points.map((p, i) => [p, at(points, (i + 1) % points.length)]);

export const outlines = ({ faces }: Piece, view: View): Segment[] =>
  faces.filter(({ normal }) => turn(normal, view)[2] > 0).flatMap(({ points }) => loop(points));
