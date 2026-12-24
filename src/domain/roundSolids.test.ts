import { describe, expect, it } from 'vitest';
import {
  gammaOf,
  planeRange,
  sectionOf,
  snapTilt,
  sphereAt,
  toSpace,
  type RoundPlane,
  type RoundSolid,
  type SectionKind,
} from './roundSolids';

const cone: RoundSolid = { kind: 'cone', r: 4, h: 8 };
const cylinder: RoundSolid = { kind: 'cylinder', r: 4, h: 8 };
const GAMMA = 63.43494882292201;

describe('the cone’s angle γ and the snap to it', () => {
  it('γ of the 4 × 8 cone is atan 2', () => expect(gammaOf(cone)).toBeCloseTo(63.4349, 4));
  it('has no γ for a cylinder or a sphere', () => {
    expect(gammaOf(cylinder)).toBeNull();
    expect(gammaOf({ kind: 'sphere', R: 5 })).toBeNull();
  });
  it('snaps 63° to γ and leaves 62° alone', () => {
    expect(snapTilt(63, cone)).toBe(gammaOf(cone));
    expect(snapTilt(62, cone)).toBe(62);
    expect(snapTilt(63, cylinder)).toBe(63);
  });
});

describe('where the plane may be', () => {
  it('meets the axis between the bases, or stands off it up to r when upright', () => {
    expect(planeRange(cone, 30)).toEqual({ min: 0, max: 8 });
    expect(planeRange(cone, 90)).toEqual({ min: 0, max: 4 });
    expect(planeRange({ kind: 'sphere', R: 5 }, 0)).toEqual({ min: 0, max: 10 });
  });
});

describe('sections of the cone', () => {
  it.each<[number, number, SectionKind]>([
    [0, 3, 'circle'],
    [30, 3, 'ellipse'],
    [GAMMA, 3, 'parabola'],
    [80, 3, 'hyperbola'],
    [90, 2, 'hyperbola'],
    [90, 0, 'triangle'],
    [90, 4, 'point'],
    [30, 8, 'point'],
    [GAMMA, 8, 'segment'],
    [80, 8, 'triangle'],
    [10, 0.5, 'ellipsePart'],
  ])('θ = %d°, at %d → %s', (tilt, at, kind) => {
    expect(sectionOf(cone, { tilt, at }).kind).toBe(kind);
  });

  it('the default cut is a whole ellipse with a ≈ 3.149, b ≈ 2.611, area ≈ 25.833', () => {
    const section = sectionOf(cone, { tilt: 30, at: 3 });
    expect(section.axes?.along).toBeCloseTo(3.14918, 4);
    expect(section.axes?.across).toBeCloseTo(2.61116, 4);
    expect(section.area).toBeCloseTo(25.8334, 3);
    expect(section.piTimes).toBeCloseTo(8.22304, 4);
  });
});

describe('sections with an exact multiple of π', () => {
  it.each<[RoundSolid, RoundPlane, SectionKind, number]>([
    [{ kind: 'cylinder', r: 3, h: 20 }, { tilt: 60, at: 10 }, 'ellipse', 18],
    [{ kind: 'cylinder', r: 3, h: 20 }, { tilt: 0, at: 5 }, 'circle', 9],
    [{ kind: 'sphere', R: 5 }, { tilt: 0, at: sphereAt(5, 3) }, 'circle', 16],
    [{ kind: 'sphere', R: 13 }, { tilt: 0, at: sphereAt(13, -5) }, 'circle', 144],
  ])('%o cut by %o', (solid, plane, kind, times) => {
    const section = sectionOf(solid, plane);
    expect(section.kind).toBe(kind);
    expect(section.piTimes).toBeCloseTo(times, 9);
    expect(section.area).toBeCloseTo(Math.PI * times, 6);
  });
});

describe('sections of the cylinder and the sphere', () => {
  it('a tilted plane that reaches a base leaves part of an ellipse', () => {
    const section = sectionOf(cylinder, { tilt: 60, at: 4 });
    expect(section.kind).toBe('ellipsePart');
    expect(section.piTimes).toBeNull();
    expect(section.axes).toBeNull();
  });
  it('a tilted cut clear of both bases is a whole ellipse, whatever the rounding', () => {
    expect(sectionOf({ kind: 'cylinder', r: 8, h: 16 }, { tilt: 18, at: 8 }).kind).toBe('ellipse');
    const wrong: string[] = [];
    for (let r = 2; r <= 10; r++)
      for (let h = 2; h <= 20; h++)
        for (let tilt = 5; tilt <= 80; tilt += 5)
          for (let at = 0.5; at < h; at += 0.5) {
            const reach = r * Math.tan((tilt * Math.PI) / 180);
            const fits = at - reach >= 0.01 && at + reach <= h - 0.01;
            const spills = at - reach <= -0.01 || at + reach >= h + 0.01;
            const kind = sectionOf({ kind: 'cylinder', r, h }, { tilt, at }).kind;
            if ((fits && kind !== 'ellipse') || (spills && kind !== 'ellipsePart')) wrong.push(`${r}×${h} θ${tilt} at${at}: ${kind}`);
          }
    expect(wrong).toEqual([]);
  });
  it('an upright plane gives a rectangle, or one generator when it only touches', () => {
    const rectangle = sectionOf(cylinder, { tilt: 90, at: 2 });
    expect(rectangle.kind).toBe('rectangle');
    expect(rectangle.area).toBeCloseTo(8 * 2 * Math.sqrt(12), 6);
    expect(sectionOf(cylinder, { tilt: 90, at: 4 }).kind).toBe('segment');
  });
  it('the sphere at d = ±R is a point', () => {
    expect(sectionOf({ kind: 'sphere', R: 5 }, { tilt: 0, at: sphereAt(5, 5) }).kind).toBe('point');
    expect(sectionOf({ kind: 'sphere', R: 5 }, { tilt: 0, at: sphereAt(5, -5) }).kind).toBe('point');
  });
  it('a point or a line has no area', () => {
    expect(sectionOf(cone, { tilt: 90, at: 4 }).area).toBe(0);
    expect(sectionOf(cylinder, { tilt: 90, at: 4 }).area).toBe(0);
  });
});

/** Radius of the solid at height y, written here again so the check does not lean on the code it checks. */
function radiusAt(solid: RoundSolid, y: number): number {
  if (solid.kind === 'cylinder') return solid.r;
  if (solid.kind === 'cone') return (solid.r * (solid.h - y)) / solid.h;
  return Math.sqrt(Math.max(0, solid.R ** 2 - (y - solid.R) ** 2));
}
const heightOf = (solid: RoundSolid) => (solid.kind === 'sphere' ? 2 * solid.R : solid.h);

/** The area by slicing the plane into thin strips across s, each as wide as the solid there. */
function stripArea(solid: RoundSolid, plane: RoundPlane): number {
  const steps = 200_000;
  const [from, to] = [-50, 50];
  const ds = (to - from) / steps;
  let area = 0;
  for (let i = 0; i < steps; i += 1) {
    const [x, y] = toSpace(plane, { s: from + (i + 0.5) * ds, t: 0 });
    if (y < 0 || y > heightOf(solid)) continue;
    const half = radiusAt(solid, y) ** 2 - x ** 2;
    if (half > 0) area += 2 * Math.sqrt(half) * ds;
  }
  return area;
}

describe('checked another way', () => {
  it.each<[RoundSolid, RoundPlane]>([
    [cone, { tilt: 10, at: 0.5 }],
    [cone, { tilt: 80, at: 3 }],
    [cone, { tilt: GAMMA, at: 3 }],
    [cylinder, { tilt: 60, at: 4 }],
    [cone, { tilt: 30, at: 3 }],
  ])('the area of %o cut by %o matches thin strips to 0.05 %', (solid, plane) => {
    const area = sectionOf(solid, plane).area;
    expect(Math.abs(area - stripArea(solid, plane)) / area).toBeLessThan(5e-4);
  });

  it('1000 random cuts: the outline lies on the plane and the surface, and the cone follows θ against γ', () => {
    let state = 20261223;
    const next = (n: number) => {
      state = (state * 1103515245 + 12345) % 2147483648;
      return state % n;
    };
    for (let i = 0; i < 1000; i += 1) {
      const kind = (['cylinder', 'cone', 'sphere'] as const)[next(3)] ?? 'cone';
      const solid: RoundSolid = kind === 'sphere' ? { kind, R: 2 + next(19) } : { kind, r: 2 + next(19), h: 2 + next(19) };
      const tilt = kind === 'sphere' ? 0 : next(91);
      const { max } = planeRange(solid, tilt);
      const plane = { tilt, at: next(2 * max + 1) / 2 };
      const section = sectionOf(solid, plane);
      const limit = 1e-6 * Math.max(heightOf(solid), solid.kind === 'sphere' ? solid.R : solid.r) ** 2;
      // One check per cut, not per point: 800 000 separate checks are too slow for CI.
      const off = section.outline.filter((point) => {
        const [x, y, z] = toSpace(plane, point);
        const between = y > -1e-9 && y < heightOf(solid) + 1e-9;
        return !between || Math.abs(x ** 2 + z ** 2 - radiusAt(solid, y) ** 2) >= limit;
      });
      expect(off, `${JSON.stringify(solid)} ${JSON.stringify(plane)}`).toEqual([]);
      if (solid.kind === 'cone' && tilt < 90 && plane.at > 0 && plane.at < solid.h) {
        const gamma = (Math.atan2(solid.h, solid.r) * 180) / Math.PI;
        const expected =
          tilt === 0 ? ['circle'] : Math.abs(tilt - gamma) < 1e-9 ? ['parabola'] : tilt < gamma ? ['ellipse', 'ellipsePart'] : ['hyperbola'];
        expect(expected, `${JSON.stringify(solid)} ${JSON.stringify(plane)}`).toContain(section.kind);
      }
    }
  });
});
