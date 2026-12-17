import { describe, expect, it } from 'vitest';
import { cut, edgePoint, pointAt, type EdgePoint, type Section } from './section';
import { buildSolid, type Solid, type SolidSpec } from './solids';
import { dot, length, sub } from './vector';

/** [from, to, distance from `from`], with vertices by their textbook names. */
type Mark = readonly [string, string, number];

function marks(solid: Solid, list: readonly [Mark, Mark, Mark]): [EdgePoint, EdgePoint, EdgePoint] {
  const at = ([from, to, distance]: Mark) =>
    edgePoint(solid, solid.labels.indexOf(from), solid.labels.indexOf(to), distance);
  return [at(list[0]), at(list[1]), at(list[2])];
}

function section(spec: SolidSpec, list: readonly [Mark, Mark, Mark]): Section {
  const solid = buildSolid(spec);
  const result = cut(solid, marks(solid, list));
  if (!result.ok) throw new Error(result.reason);
  return result.section;
}

const cube = buildSolid({ kind: 'cube', a: 6 });

describe('sections with known answers', () => {
  it('cube through six midpoints: a regular hexagon', () => {
    const s = section({ kind: 'cube', a: 6 }, [['C', 'D', 3], ['B', 'B₁', 3], ['A₁', 'D₁', 3]]);
    expect(s.sides).toHaveLength(6);
    for (const side of s.sides) expect(side).toBeCloseTo(3 * Math.SQRT2, 9);
    expect(s.area).toBeCloseTo(27 * Math.sqrt(3), 9);
  });

  it('cube corner: an equilateral triangle', () => {
    const s = section({ kind: 'cube', a: 6 }, [['B', 'A', 2], ['B', 'C', 2], ['B', 'B₁', 2]]);
    expect(s.sides).toHaveLength(3);
    expect(s.area).toBeCloseTo(2 * Math.sqrt(3), 9);
  });

  it('cuboid parallel to its base: the base again', () => {
    const s = section({ kind: 'cuboid', a: 8, b: 5, c: 4 }, [['A', 'A₁', 1], ['B', 'B₁', 1], ['C', 'C₁', 1]]);
    expect(s.sides.map((x) => Math.round(x * 1e6) / 1e6).sort()).toEqual([5, 5, 8, 8]);
    expect(s.area).toBeCloseTo(40, 9);
  });

  it('prism parallel to its base: the base again', () => {
    const s = section({ kind: 'prism', a: 6, h: 6 }, [['A', 'A₁', 2], ['B', 'B₁', 2], ['C', 'C₁', 2]]);
    expect(s.sides).toHaveLength(3);
    expect(s.area).toBeCloseTo(9 * Math.sqrt(3), 9);
  });

  it('pyramid half way up: a square with half the side', () => {
    const half = Math.sqrt(54) / 2;
    const s = section({ kind: 'pyramid', a: 6, h: 6 }, [['S', 'A', half], ['S', 'B', half], ['S', 'C', half]]);
    expect(s.sides).toHaveLength(4);
    expect(s.area).toBeCloseTo(9, 9);
  });

  it('tetrahedron through four midpoints: a square', () => {
    const s = section({ kind: 'tetrahedron', a: 6 }, [['A', 'C', 3], ['B', 'C', 3], ['B', 'S', 3]]);
    expect(s.sides).toHaveLength(4);
    for (const side of s.sides) expect(side).toBeCloseTo(3, 9);
    expect(s.area).toBeCloseTo(9, 9);
  });
});

describe('the plane passes exactly through a vertex', () => {
  it('lists it once', () => {
    // This plane meets the cube's top only at B₁, where three edges end.
    const s = section({ kind: 'cube', a: 6 }, [['A', 'D', 3], ['C', 'D', 3], ['A', 'A₁', 2]]);
    const corner = cube.vertices[cube.labels.indexOf('B₁')]!;
    expect(s.polygon.filter((p) => length(sub(p, corner)) < 1e-9)).toHaveLength(1);
    expect(s.polygon).toHaveLength(5);
    const keys = s.polygon.map((p) => p.map((x) => x.toFixed(6)).join());
    expect(new Set(keys).size).toBe(keys.length);
    for (const side of s.sides) expect(side).toBeGreaterThan(1e-6);
  });
});

it('counts an edge of the solid that lies in the plane as a side', () => {
  // Equal distances on AA₁ and DD₁ make the plane contain the whole edge B₁C₁: three faces are cut, not four.
  const s = section({ kind: 'cube', a: 6 }, [['B₁', 'C₁', 2], ['A', 'A₁', 3], ['D', 'D₁', 3]]);
  expect(s.sides).toHaveLength(4);
  expect(s.area).toBeCloseTo(6 * Math.sqrt(45), 9);
});

it('gives the same section whatever the order of the points', () => {
  const [p, q, r] = marks(cube, [['C', 'D', 2], ['B', 'B₁', 4], ['A₁', 'D₁', 1]]);
  const one = cut(cube, [p, q, r]);
  const two = cut(cube, [q, p, r]);
  if (!one.ok || !two.ok) throw new Error('both must be valid');
  expect(two.section.area).toBeCloseTo(one.section.area, 9);
  expect(two.section.sides).toHaveLength(one.section.sides.length);
  expect(dot(one.section.normal, two.section.normal)).toBeCloseTo(-1, 9);
});

it('knows on which face each side lies', () => {
  const faces = (list: readonly [Mark, Mark, Mark]) => {
    const result = cut(cube, marks(cube, list));
    if (!result.ok) throw new Error(result.reason);
    return result.section.faces.map((on) => on.length).sort();
  };
  expect(faces([['C', 'D', 3], ['B', 'B₁', 3], ['A₁', 'D₁', 3]])).toEqual([1, 1, 1, 1, 1, 1]);
  // Here one side is the whole edge B₁C₁, shared by two faces.
  expect(faces([['B₁', 'C₁', 2], ['A', 'A₁', 3], ['D', 'D₁', 3]])).toEqual([1, 1, 1, 2]);
});

describe('edge points', () => {
  it('measures from the vertex you name', () => {
    const b = cube.labels.indexOf('B');
    const a = cube.labels.indexOf('A');
    expect(pointAt(cube, edgePoint(cube, b, a, 2))).toEqual(pointAt(cube, edgePoint(cube, a, b, 4)));
  });

  it('refuses two vertices that share no edge', () => {
    expect(() => edgePoint(cube, 0, 6, 1)).toThrow(RangeError);
  });
});

describe('no section', () => {
  const reason = (points: [EdgePoint, EdgePoint, EdgePoint]) => {
    const result = cut(cube, points);
    return result.ok ? 'ok' : result.reason;
  };

  it('two points on one edge', () => {
    expect(reason(marks(cube, [['A', 'B', 1], ['A', 'B', 4], ['C', 'C₁', 3]]))).toBe('same-edge');
  });

  it('three points on one face', () => {
    expect(reason(marks(cube, [['A', 'B', 1], ['B', 'C', 4], ['C', 'D', 3]]))).toBe('same-face');
  });

  it.each([0, 6, -1, 7, NaN])('a distance of %d on an edge of 6', (distance) => {
    const [p, q, r] = marks(cube, [['A', 'B', 1], ['B', 'C', 4], ['D', 'D₁', 3]]);
    expect(reason([{ ...p, distance }, q, r])).toBe('out-of-range');
  });

  it('an edge that does not exist', () => {
    const [, q, r] = marks(cube, [['A', 'B', 1], ['B', 'C', 4], ['D', 'D₁', 3]]);
    expect(reason([{ edge: 99, distance: 1 }, q, r])).toBe('out-of-range');
  });
});
