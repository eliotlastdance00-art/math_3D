import { describe, expect, it } from 'vitest';
import { determinant, IDENTITY, type Matrix3 } from '../../domain/matrix';
import { at } from '../../domain/at';
import { cross, dot, length, sub, type Vec3 } from '../../domain/vector';
import { CUBE, cubeAfter, frameFor, toScene } from './matrixPicture';
import { turn, type View } from './view';

const view: View = { yaw: -0.6, pitch: 0.45 };
const mirror: Matrix3 = [
  [-1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];
const flat: Matrix3 = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 0],
];

describe('toScene', () => {
  it('keeps space right-handed: x × y = z', () => {
    const [x, y, z] = [toScene([1, 0, 0]), toScene([0, 1, 0]), toScene([0, 0, 1])];
    expect(cross(x, y)).toEqual(z);
  });

  it('puts z up, as in the textbook', () => {
    expect(toScene([0, 0, 1])).toEqual([0, 1, 0]);
  });
});

describe('cube', () => {
  it('has its faces anticlockwise seen from outside', () => {
    const centre: Vec3 = [0.5, 0.5, 0.5];
    for (const face of CUBE.faces) {
      const [a, b, c] = face.map((i) => at(CUBE.vertices, i));
      const normal = cross(sub(b ?? centre, a ?? centre), sub(c ?? centre, a ?? centre));
      expect(dot(normal, sub(a ?? centre, centre))).toBeGreaterThan(0);
    }
    expect(CUBE.edges).toHaveLength(12);
  });

  it('shows three faces from outside when nothing is mirrored', () => {
    const cube = cubeAfter(IDENTITY, view);
    expect(cube.faces.filter((face) => face.isFront)).toHaveLength(3);
    expect(cube.showsInside).toBe(false);
    expect(cube.edges.filter((edge) => !edge.isVisible)).toHaveLength(3);
  });

  it('shows the inside when the matrix mirrors space', () => {
    const cube = cubeAfter(mirror, view);
    expect(determinant(mirror)).toBeLessThan(0);
    expect(cube.showsInside).toBe(true);
    expect(cube.faces.filter((face) => face.isFront)).toHaveLength(3);
    for (const face of cube.faces.filter((f) => f.isFront)) expect(turn(face.normal, view)[2]).toBeGreaterThan(0);
  });

  it('draws a flat cube with every edge in sight', () => {
    const cube = cubeAfter(flat, view);
    expect(cube.isFlat).toBe(true);
    expect(cube.edges.every((edge) => edge.isVisible)).toBe(true);
  });
});

describe('frameFor', () => {
  it('holds both cubes and the axes', () => {
    const big: Matrix3 = [
      [10, 0, 0],
      [0, 2, -10],
      [0, 0, 3],
    ];
    const frame = frameFor(big);
    expect(frame.axis).toBeGreaterThanOrEqual(10);
    for (const p of [...CUBE.vertices, ...cubeAfter(big, view).vertices]) {
      expect(length(sub(p, frame.centre))).toBeLessThanOrEqual(frame.radius + 1e-9);
    }
  });
});
