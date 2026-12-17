import { describe, expect, it } from 'vitest';
import { buildSolid, type SolidSpec } from './solids';
import { dot, mean, sub } from './vector';

const specs: SolidSpec[] = [
  { kind: 'cube', a: 6 },
  { kind: 'cuboid', a: 8, b: 5, c: 4 },
  { kind: 'prism', a: 6, h: 6 },
  { kind: 'pyramid', a: 6, h: 6 },
  { kind: 'tetrahedron', a: 6 },
];

describe.each(specs)('$kind', (spec) => {
  const solid = buildSolid(spec);

  it('is a closed solid: V − E + F = 2, and every edge borders two faces', () => {
    expect(solid.vertices.length - solid.edges.length + solid.faces.length).toBe(2);
    for (const edge of solid.edges) expect(new Set(edge.faces).size).toBe(2);
  });

  it('has every face normal pointing outward', () => {
    const centre = mean(solid.vertices);
    solid.faces.forEach((face, i) => {
      const faceCentre = mean(face.map((v) => solid.vertices[v]!));
      expect(dot(solid.faceNormals[i]!, sub(faceCentre, centre))).toBeGreaterThan(0);
    });
  });

  it('has one label per vertex', () => {
    expect(solid.labels).toHaveLength(solid.vertices.length);
    expect(new Set(solid.labels).size).toBe(solid.labels.length);
  });
});

describe('volumes', () => {
  it.each([
    [{ kind: 'cube', a: 6 }, 216],
    [{ kind: 'cuboid', a: 8, b: 5, c: 4 }, 160],
    [{ kind: 'prism', a: 6, h: 6 }, 9 * Math.sqrt(3) * 6],
    [{ kind: 'pyramid', a: 6, h: 6 }, 72],
    [{ kind: 'tetrahedron', a: 6 }, 18 * Math.sqrt(2)],
  ] as const)('%j is %d', (spec, volume) => {
    expect(buildSolid(spec).volume).toBeCloseTo(volume, 9);
  });
});

describe('sizes', () => {
  it('gives the regular solids equal edges', () => {
    for (const spec of [
      { kind: 'cube', a: 6 },
      { kind: 'tetrahedron', a: 7 },
    ] as const) {
      for (const edge of buildSolid(spec).edges) expect(edge.length).toBeCloseTo(spec.a, 9);
    }
  });

  it('gives the prism edges a and h', () => {
    const lengths = buildSolid({ kind: 'prism', a: 6, h: 4 }).edges.map((e) => e.length);
    expect(lengths.filter((l) => Math.abs(l - 6) < 1e-9)).toHaveLength(6);
    expect(lengths.filter((l) => Math.abs(l - 4) < 1e-9)).toHaveLength(3);
  });

  it('puts the pyramid apex h above the base', () => {
    const { vertices } = buildSolid({ kind: 'pyramid', a: 6, h: 5 });
    expect(vertices[4]![1] - vertices[0]![1]).toBeCloseTo(5, 9);
  });

  it.each([0, -1, NaN, Infinity])('rejects the size %d', (size) => {
    expect(() => buildSolid({ kind: 'cube', a: size })).toThrow(RangeError);
    expect(() => buildSolid({ kind: 'cuboid', a: 2, b: size, c: 2 })).toThrow(RangeError);
  });
});
