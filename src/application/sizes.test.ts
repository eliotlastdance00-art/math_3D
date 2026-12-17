import { describe, expect, it } from 'vitest';
import { buildSolid } from '../domain/solids';
import { carryPoints, startPoints } from './points';
import { lengthOf, measures, parseSize, SIZES, sizeOf, withSize } from './sizes';
import { DEFAULT_SPECS, KINDS } from './solids';
import { cut } from '../domain/section';

it.each([
  ['2', 2], ['20', 20], [' 7 ', 7], ['07', 7],
  ['', null], ['1', null], ['21', null], ['2.5', null], ['2,5', null], ['-3', null], ['1e1', null], ['abc', null],
])('reads %j as %j', (text, expected) => {
  expect(parseSize(text)).toBe(expected);
});

describe.each(KINDS)('%s', (kind) => {
  // Different sizes, so that no size can be taken for another.
  const spec = SIZES[kind].reduce((s, { name }, i) => withSize(s, name, 5 + 4 * i), DEFAULT_SPECS[kind]);
  const solid = buildSolid(spec);

  it('shows every size where the solid really has that length', () => {
    const shown = measures(solid);
    expect(shown.map((m) => m.name)).toEqual(SIZES[kind].map((s) => s.name));
    for (const { name, value, segments } of shown) {
      expect(value).toBe(sizeOf(spec, name));
      expect(segments.length).toBeGreaterThan(0);
      for (const segment of segments) expect(lengthOf(segment)).toBeCloseTo(value, 9);
    }
  });

  it('keeps the points on their edges when a size changes', () => {
    const small = buildSolid(SIZES[kind].reduce((s, { name }) => withSize(s, name, 2), spec));
    const points = startPoints(solid);
    for (const [from, to] of [[solid, small], [small, solid]] as const) {
      const carried = carryPoints(from, to, points);
      expect(carried.map((p) => p.edge)).toEqual(points.map((p) => p.edge));
      expect(carried.every((p) => (p.distance * 2) % 1 === 0)).toBe(true);
      expect(cut(to, carried).ok).toBe(true);
    }
  });
});
