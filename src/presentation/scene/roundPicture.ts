import { gammaOf, toSpace, type RoundPlane, type RoundSolid } from '../../domain/roundSolids';
import type { ScreenPoint, Size } from './view';

/** Room around the solid for the angle marks. */
const MARGIN = 28;
/** The plane runs to this close to the edge of the picture. */
const EDGE = 12;
const ARC = 34;
const LABEL = 52;
/** The level line runs past the arc. */
const LEVEL = 64;

export interface AngleMark {
  centre: ScreenPoint;
  path: string;
  label: ScreenPoint;
  /** A level line from the centre, for an angle that does not sit on the base itself. */
  level: { from: ScreenPoint; to: ScreenPoint } | null;
}

export interface SideView {
  /** The solid cut along its axis: a rectangle, a triangle or a circle. */
  solid: { path: string; corners: readonly ScreenPoint[] };
  /** The plane seen edge on: a line across the picture. */
  plane: { from: ScreenPoint; to: ScreenPoint };
  /** The axis, a little longer than the solid. */
  axis: { from: ScreenPoint; to: ScreenPoint };
  /** The part of the plane inside the solid; null when it misses. */
  chord: { from: ScreenPoint; to: ScreenPoint } | null;
  /** The plane's tilt against the base; none for the sphere or a level plane. */
  tilt: AngleMark | null;
  /** The cone's generator against its base, at the right corner of the base. */
  gamma: AngleMark | null;
}

const pathOf = (points: readonly ScreenPoint[]) => `M ${points.map(({ x, y }) => `${x} ${y}`).join(' L ')} Z`;

/**
 * The solid from the side, with the axis upright, in the middle of the box. `span` is the part of
 * the plane's s line inside the solid, from the section.
 */
export function sideView(solid: RoundSolid, plane: RoundPlane, box: Size, span: readonly [number, number] | null = null): SideView {
  const halfWidth = solid.kind === 'sphere' ? solid.R : solid.r;
  const height = solid.kind === 'sphere' ? 2 * solid.R : solid.h;
  const scale = Math.min((box.width - 2 * MARGIN) / (2 * halfWidth), (box.height - 2 * MARGIN) / height);
  const screen = (x: number, y: number): ScreenPoint => ({
    x: box.width / 2 + x * scale,
    y: box.height / 2 + (height / 2 - y) * scale,
  });

  let shape: SideView['solid'];
  if (solid.kind === 'sphere') {
    const [left, right] = [screen(-solid.R, solid.R), screen(solid.R, solid.R)];
    const radius = solid.R * scale;
    shape = {
      path: `M ${left.x} ${left.y} A ${radius} ${radius} 0 1 0 ${right.x} ${right.y} A ${radius} ${radius} 0 1 0 ${left.x} ${left.y} Z`,
      corners: [],
    };
  } else {
    const corners =
      solid.kind === 'cone'
        ? [screen(-solid.r, 0), screen(solid.r, 0), screen(0, solid.h)]
        : [screen(-solid.r, 0), screen(solid.r, 0), screen(solid.r, solid.h), screen(-solid.r, solid.h)];
    shape = { path: pathOf(corners), corners };
  }

  const tilt = solid.kind === 'sphere' ? 0 : Math.min(plane.tilt, 90);
  const [ox, oy] = toSpace(plane, { s: 0, t: 0 });
  const start = screen(ox, oy);
  const direction = { x: Math.cos((tilt * Math.PI) / 180), y: -Math.sin((tilt * Math.PI) / 180) };
  const line = clip(start, direction, box);

  const inside = (s: number) => {
    const [x, y] = toSpace(plane, { s, t: 0 });
    return screen(x, y);
  };
  return {
    solid: shape,
    plane: line,
    axis: { from: screen(0, -height * 0.06), to: screen(0, height * 1.06) },
    chord: span && { from: inside(span[0]), to: inside(span[1]) },
    tilt: tiltMark(),
    gamma: gammaMark(),
  };

  function tiltMark(): AngleMark | null {
    if (solid.kind === 'sphere' || tilt < 0.5) return null;
    const sin = Math.sin((tilt * Math.PI) / 180);
    const cos = Math.cos((tilt * Math.PI) / 180);
    // Where the plane meets the level of the base, or the axis when that is out of sight.
    const onBase = screen(ox - (oy * cos) / sin, 0);
    const isOnBase = onBase.x >= MARGIN && onBase.x <= box.width - MARGIN;
    const centre = isOnBase ? onBase : start;
    return { ...mark(centre, 0, -tilt, 0), level: isOnBase ? null : { from: centre, to: { x: centre.x + LEVEL, y: centre.y } } };
  }

  function gammaMark(): AngleMark | null {
    const gamma = gammaOf(solid);
    if (gamma === null || solid.kind !== 'cone') return null;
    return { ...mark(screen(solid.r, 0), 180, 180 + gamma, 1), level: null };
  }
}

/** An arc from one screen angle to another (degrees, y down), with a place for its name. */
function mark(centre: ScreenPoint, from: number, to: number, sweep: 0 | 1): Omit<AngleMark, 'level'> {
  const at = (degrees: number, radius: number): ScreenPoint => ({
    x: centre.x + radius * Math.cos((degrees * Math.PI) / 180),
    y: centre.y + radius * Math.sin((degrees * Math.PI) / 180),
  });
  const [a, b] = [at(from, ARC), at(to, ARC)];
  return { centre, path: `M ${a.x} ${a.y} A ${ARC} ${ARC} 0 0 ${sweep} ${b.x} ${b.y}`, label: at((from + to) / 2, LABEL) };
}

/** The part of the line through `start` along `direction` that lies inside the box, less its edge. */
function clip(start: ScreenPoint, direction: ScreenPoint, box: Size): SideView['plane'] {
  let low = -Infinity;
  let high = Infinity;
  for (const [p, d, min, max] of [
    [start.x, direction.x, EDGE, box.width - EDGE],
    [start.y, direction.y, EDGE, box.height - EDGE],
  ] as const) {
    if (Math.abs(d) < 1e-12) continue;
    const [a, b] = [(min - p) / d, (max - p) / d].sort((m, n) => m - n) as [number, number];
    low = Math.max(low, a);
    high = Math.min(high, b);
  }
  const point = (k: number) => ({ x: start.x + direction.x * k, y: start.y + direction.y * k });
  return { from: point(low), to: point(high) };
}
