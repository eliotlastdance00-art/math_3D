import { describe, expect, it } from 'vitest';
import {
  IDENTITY,
  apply,
  column,
  determinant,
  effectOf,
  rotationOf,
  transition,
  transpose,
  type Matrix3,
} from './matrix';
import { surfaceVolume } from './pieces';
import { buildSolid } from './solids';
import { at } from './at';

/** Small seeded generator, so a failure can be repeated. */
function random(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let x = Math.imul(state ^ (state >>> 15), 1 | state);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

function randomMatrices(count: number): Matrix3[] {
  const next = random(18);
  const entry = () => Math.floor(next() * 7) - 3;
  return Array.from({ length: count }, () => [
    [entry(), entry(), entry()],
    [entry(), entry(), entry()],
    [entry(), entry(), entry()],
  ]);
}

const diag = (a: number, b: number, c: number): Matrix3 => [
  [a, 0, 0],
  [0, b, 0],
  [0, 0, c],
];
const turnZ90: Matrix3 = [
  [0, -1, 0],
  [1, 0, 0],
  [0, 0, 1],
];
const shear: Matrix3 = [
  [1, 0, 1],
  [0, 1, 0],
  [0, 0, 1],
];

const expectMatrix = (actual: Matrix3, expected: Matrix3) =>
  actual.forEach((row, i) => row.forEach((value, j) => expect(value).toBeCloseTo(at(expected, i)[j] ?? NaN, 9)));

describe('determinant', () => {
  it('has the known answers', () => {
    expect(determinant(IDENTITY)).toBe(1);
    expect(determinant(diag(2, 3, 4))).toBe(24);
    expect(
      determinant([
        [1, 1, 5],
        [2, 2, -3],
        [7, 7, 0.5],
      ]),
    ).toBe(0);
  });

  it('changes sign when two rows change places, and not when rows become columns', () => {
    for (const m of randomMatrices(100)) {
      const [a, b, c] = m;
      expect(determinant([b, a, c]) + determinant(m)).toBe(0);
      expect(determinant(transpose(m))).toBe(determinant(m));
    }
  });

  it('is the signed volume of the cube after the matrix', () => {
    const cube = buildSolid({ kind: 'cube', a: 1 });
    for (const m of randomMatrices(300)) {
      const faces = cube.faces.map((face) => ({
        points: face.map((index) => apply(m, at(cube.vertices, index))),
        normal: [0, 0, 0] as const,
        isCut: false,
      }));
      const volume = surfaceVolume(faces) / cube.volume;
      expect(volume).toBeCloseTo(determinant(m), 9);
      const effect = effectOf(m);
      expect(effect.volumeFactor).toBeCloseTo(Math.abs(volume), 9);
      expect(effect.isFlat).toBe(determinant(m) === 0);
      expect(effect.isMirror).toBe(determinant(m) < 0);
    }
  });
});

describe('apply', () => {
  it('sends i, j, k to the columns', () => {
    const m: Matrix3 = [
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9.5],
    ];
    expect(column(m, 0)).toEqual(apply(m, [1, 0, 0]));
    expect(column(m, 1)).toEqual(apply(m, [0, 1, 0]));
    expect(column(m, 2)).toEqual([3, 6, 9.5]);
    expect(apply(m, [1, -1, 2])).toEqual([5, 11, 18]);
  });
});

describe('transition', () => {
  it('starts at E and ends at the matrix', () => {
    for (const m of [shear, turnZ90, diag(-1, -1, 1), diag(2, 1, 0)]) {
      expectMatrix(transition(m, 0), IDENTITY);
      expectMatrix(transition(m, 1), m);
    }
  });

  it('goes in a straight line for a shear', () => {
    expectMatrix(transition(shear, 0.5), [
      [1, 0, 0.5],
      [0, 1, 0],
      [0, 0, 1],
    ]);
  });

  it('turns a rotation without shrinking the cube on the way', () => {
    for (const m of [turnZ90, diag(-1, -1, 1), transpose(turnZ90)]) {
      for (const t of [0.25, 0.5, 0.75]) expect(determinant(transition(m, t))).toBeCloseTo(1, 9);
    }
    // The straight line would halve the volume halfway: that is what must not be shown.
    const average: Matrix3 = [
      [0.5, -0.5, 0],
      [0.5, 0.5, 0],
      [0, 0, 1],
    ];
    expect(determinant(average)).toBeCloseTo(0.5, 9);
    expectMatrix(transition(turnZ90, 0.5), [
      [Math.SQRT1_2, -Math.SQRT1_2, 0],
      [Math.SQRT1_2, Math.SQRT1_2, 0],
      [0, 0, 1],
    ]);
  });

  it('knows a rotation when it sees one', () => {
    expect(rotationOf(turnZ90)).toEqual({ axis: [0, 0, 1], angle: Math.PI / 2 });
    expect(rotationOf(diag(-1, -1, 1))?.angle).toBeCloseTo(Math.PI, 9);
    for (const m of [IDENTITY, shear, diag(-1, 1, 1), diag(2, 1, 1)]) expect(rotationOf(m)).toBeNull();
  });
});
