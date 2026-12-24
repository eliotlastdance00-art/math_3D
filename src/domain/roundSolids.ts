import type { Vec3 } from './vector';

/**
 * Round solids cut by a plane. The solid stands on its base at y = 0 with its axis along y; the
 * plane always contains the z direction, so everything is symmetric about z = 0 and the side view
 * is the plane z = 0. Inside the plane, s runs up the slope and t along z.
 */
export type RoundKind = 'cylinder' | 'cone' | 'sphere';
export type RoundSolid =
  | { kind: 'cylinder'; r: number; h: number }
  | { kind: 'cone'; r: number; h: number }
  | { kind: 'sphere'; R: number };

/**
 * `tilt`: degrees from the base, 0–90. `at`: where the plane meets the axis (a height, cm) when
 * tilt < 90; its distance from the axis when tilt = 90. For the sphere tilt is 0 and at = R + d.
 */
export interface RoundPlane {
  tilt: number;
  at: number;
}

export type SectionKind =
  | 'none'
  | 'point'
  | 'segment'
  | 'circle'
  | 'ellipse'
  | 'ellipsePart'
  | 'parabola'
  | 'hyperbola'
  | 'triangle'
  | 'rectangle';

export interface PlanePoint {
  s: number;
  t: number;
}

export interface RoundSection {
  kind: SectionKind;
  /** Closed outline in plane coordinates, cm; empty for 'none'. */
  outline: readonly PlanePoint[];
  /** cm²; 0 for none, point and segment. */
  area: number;
  /** area / π, only for a whole circle or a whole ellipse. */
  piTimes: number | null;
  /** Half-lengths along s and across it, only for a whole circle or a whole ellipse. */
  axes: { along: number; across: number } | null;
}

const DEGREE = Math.PI / 180;
/** Lengths below this, in cm, are zero. */
const TINY = 1e-9;
/** Points along s on each side of the outline. */
const SAMPLES = 400;
/** The tilt within which the plane is taken to run along a generator. */
const SNAP = 0.5;

/** The angle between the cone's base and its generator, in degrees. */
export function gammaOf(solid: RoundSolid): number | null {
  return solid.kind === 'cone' ? Math.atan2(solid.h, solid.r) / DEGREE : null;
}

/** Whole-degree sliders never land on γ itself: the nearest step stands for it. */
export function snapTilt(tilt: number, solid: RoundSolid): number {
  const gamma = gammaOf(solid);
  return gamma !== null && Math.abs(tilt - gamma) <= SNAP ? gamma : tilt;
}

const isUpright = (tilt: number) => tilt >= 90 - TINY;
const heightOf = (solid: RoundSolid) => (solid.kind === 'sphere' ? 2 * solid.R : solid.h);

export function planeRange(solid: RoundSolid, tilt: number): { min: number; max: number } {
  if (solid.kind !== 'sphere' && isUpright(tilt)) return { min: 0, max: solid.r };
  return { min: 0, max: heightOf(solid) };
}

export const sphereAt = (R: number, d: number): number => R + d;

/** Where the plane starts and which way s runs. */
function frame({ tilt, at }: RoundPlane) {
  if (isUpright(tilt)) return { ox: at, oy: 0, cos: 0, sin: 1 };
  return { ox: 0, oy: at, cos: Math.cos(tilt * DEGREE), sin: Math.sin(tilt * DEGREE) };
}

export function toSpace(plane: RoundPlane, { s, t }: PlanePoint): Vec3 {
  const { ox, oy, cos, sin } = frame(plane);
  return [ox + s * cos, oy + s * sin, t];
}

/** ρ(y)² = c0 + c1·y + c2·y², the squared radius at height y. */
function radiusSquared(solid: RoundSolid): [number, number, number] {
  if (solid.kind === 'cylinder') return [solid.r ** 2, 0, 0];
  if (solid.kind === 'sphere') return [0, 2 * solid.R, -1];
  const k = (solid.r / solid.h) ** 2;
  return [k * solid.h ** 2, -2 * k * solid.h, k];
}

type Interval = readonly [number, number];

/** Where a·s² + b·s + c ≥ 0, as up to two pieces. */
function nonNegative(a: number, b: number, c: number): Interval[] {
  const all: Interval = [-Infinity, Infinity];
  if (Math.abs(a) <= TINY) {
    if (Math.abs(b) <= TINY) return c >= -TINY ? [all] : [];
    return b > 0 ? [[-c / b, Infinity]] : [[-Infinity, -c / b]];
  }
  const disc = b * b - 4 * a * c;
  if (disc < 0) return a > 0 ? [all] : [];
  const root = Math.sqrt(disc);
  const [low, high] = [(-b - root) / (2 * a), (-b + root) / (2 * a)].sort((p, q) => p - q) as [number, number];
  return a > 0 ? [[-Infinity, low], [high, Infinity]] : [[low, high]];
}

/** The part of the plane's s line that lies between the bases and inside the side surface. */
function span(pieces: Interval[], [from, to]: Interval): Interval | null {
  const kept = pieces
    .map(([a, b]): Interval => [Math.max(a, from), Math.min(b, to)])
    .filter(([a, b]) => b >= a - TINY);
  // On a real solid only one piece survives: the other branch of a hyperbola is on the cone's
  // missing upper half. Two touching pieces meet at the apex.
  if (kept.length === 0) return null;
  const first = kept[0] as Interval;
  const last = kept[kept.length - 1] as Interval;
  return last[0] - first[1] <= TINY ? [first[0], last[1]] : kept.reduce((p, q) => (q[1] - q[0] > p[1] - p[0] ? q : p));
}

function shoelace(points: readonly PlanePoint[]): number {
  let twice = 0;
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length] as PlanePoint;
    twice += p.s * q.t - q.s * p.t;
  });
  return Math.abs(twice) / 2;
}

const NONE: RoundSection = { kind: 'none', outline: [], area: 0, piTimes: null, axes: null };

export function sectionOf(solid: RoundSolid, plane: RoundPlane): RoundSection {
  const { ox, oy, cos, sin } = frame(plane);
  const [c0, c1, c2] = radiusSquared(solid);
  const top = heightOf(solid);
  // g(s) = ρ(y(s))² − x(s)², the squared half-width of the section at s.
  const a = c2 * sin * sin - cos * cos;
  const b = c1 * sin + 2 * c2 * oy * sin - 2 * ox * cos;
  const c = c0 + c1 * oy + c2 * oy * oy - ox * ox;
  const g = (s: number) => a * s * s + b * s + c;
  const half = (s: number) => Math.sqrt(Math.max(0, g(s)));

  let between: Interval;
  if (sin > TINY) between = [-oy / sin, (top - oy) / sin];
  else if (oy >= -TINY && oy <= top + TINY) between = [-Infinity, Infinity];
  else return NONE;
  const found = span(nonNegative(a, b, c), between);
  if (!found || !Number.isFinite(found[0]) || !Number.isFinite(found[1])) return NONE;
  const [from, to] = found;

  const middle = (from + to) / 2;
  const reach = (to - from) / 2;
  const along = Array.from({ length: SAMPLES + 1 }, (_, k) => middle - reach * Math.cos((Math.PI * k) / SAMPLES));
  const upper = along.map((s) => ({ s, t: half(s) }));
  const lower = upper.map(({ s, t }) => ({ s, t: -t })).reverse();
  const outline = [...upper, ...lower];
  const across = Math.max(...upper.map(({ t }) => t));

  const flat = (kind: SectionKind): RoundSection => ({ kind, outline, area: 0, piTimes: null, axes: null });
  const part = (kind: SectionKind): RoundSection => ({ kind, outline, area: shoelace(outline), piTimes: null, axes: null });
  const whole = (kind: SectionKind): RoundSection => ({
    kind,
    outline,
    area: Math.PI * reach * across,
    piTimes: reach * across,
    axes: { along: reach, across },
  });

  const tilt = isUpright(plane.tilt) ? 90 : plane.tilt;
  if (solid.kind === 'cone') {
    const throughApex = isUpright(tilt) ? Math.abs(plane.at) <= TINY : Math.abs(plane.at - solid.h) <= TINY;
    if (throughApex) {
      const gamma = gammaOf(solid) ?? 0;
      if (Math.abs(tilt - gamma) <= TINY) return flat('segment');
      return tilt < gamma ? flat('point') : part('triangle');
    }
  }
  if (reach <= TINY) return flat('point');
  if (across <= TINY) return flat('segment');
  if (solid.kind === 'cylinder' && isUpright(tilt)) return part('rectangle');
  if (solid.kind === 'sphere' || tilt <= TINY) return whole('circle');
  if (Math.abs(a) <= TINY) return part('parabola');
  if (a > 0) return part('hyperbola');
  // g carries rounding of about ε·size², so a half-width that should be 0 comes out near √ε·size
  // (≈ 1e-7 at size 8). A cut reaches a base only when its half-width there is clearly more.
  const edge = 1e-6 * Math.max(top, Math.sqrt(Math.abs(c0)));
  const reachesBase = half(from) > edge || half(to) > edge;
  return reachesBase ? part('ellipsePart') : whole('ellipse');
}
