import { describe, expect, it } from 'vitest';
import { cut } from '../domain/section';
import { buildSolid } from '../domain/solids';
import { sideOptions } from './cutting';
import { SIZES, withSize } from './sizes';
import { DEFAULT_SPECS, KINDS } from './solids';
import { clarity, newTask } from './task';

/** Repeatable random numbers (a linear congruential generator). */
function random(seed: number): () => number {
  return () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
}

describe.each(KINDS)('%s', (kind) => {
  it('gives clear sections, every number of sides about equally often', () => {
    const solid = buildSolid(DEFAULT_SPECS[kind]);
    const next = random(5);
    const count = new Map<number, number>();
    const rounds = 400;
    for (let i = 0; i < rounds; i++) {
      const points = newTask(solid, next);
      const result = cut(solid, points);
      if (!result.ok) throw new Error(result.reason);
      expect(clarity(solid, result.section)).toBeGreaterThanOrEqual(1);
      for (const p of points) expect((p.distance * 2) % 1).toBe(0);
      const sides = result.section.sides.length;
      count.set(sides, (count.get(sides) ?? 0) + 1);
    }
    const options = sideOptions(kind);
    for (const sides of options) {
      expect(count.get(sides) ?? 0, `${sides} sides`).toBeGreaterThan((rounds / options.length) * 0.6);
    }
  });

  it('finds a section for the longest and the flattest solid', () => {
    const extremes = SIZES[kind].map(({ name }) => name);
    for (const long of extremes) {
      for (const [big, rest] of [[20, 2], [2, 20], [2, 2]] as const) {
        const spec = extremes.reduce(
          (s, name) => withSize(s, name, name === long ? big : rest),
          DEFAULT_SPECS[kind],
        );
        const solid = buildSolid(spec);
        const next = random(9);
        for (let i = 0; i < 20; i++) expect(cut(solid, newTask(solid, next)).ok).toBe(true);
      }
    }
  });
});

it('does not call a nearly straight corner clear', () => {
  const solid = buildSolid({ kind: 'cuboid', a: 15, b: 5, c: 4 });
  const next = random(3);
  for (let i = 0; i < 300; i++) {
    const result = cut(solid, newTask(solid, next));
    if (!result.ok) throw new Error(result.reason);
    const { flat } = result.section;
    flat.forEach((p, j) => {
      const q = flat[(j + 1) % flat.length]!;
      const r = flat[(j + 2) % flat.length]!;
      const inner = Math.acos(
        ((p.x - q.x) * (r.x - q.x) + (p.y - q.y) * (r.y - q.y)) /
          (Math.hypot(p.x - q.x, p.y - q.y) * Math.hypot(r.x - q.x, r.y - q.y)),
      );
      expect((inner * 180) / Math.PI).toBeLessThanOrEqual(160.001);
    });
  }
});

it('ends even when the random numbers are useless', () => {
  const solid = buildSolid(DEFAULT_SPECS.cube);
  for (const stuck of [0, 0.5, 1]) expect(cut(solid, newTask(solid, () => stuck)).ok).toBe(true);
});
