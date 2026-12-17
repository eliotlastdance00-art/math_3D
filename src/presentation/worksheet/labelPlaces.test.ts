import { expect, it } from 'vitest';
import { newTask } from '../../application/task';
import { DEFAULT_SPECS, KINDS } from '../../application/solids';
import { pointAt } from '../../domain/section';
import { buildSolid, type SolidSpec } from '../../domain/solids';
import { startView, toScreen } from '../scene/view';
import { DOT, placeLabels, roomFor } from './labelPlaces';
import { SIZE, scaleOnPaper } from './paper';

/** Repeatable random numbers (a linear congruential generator). */
function random(seed: number): () => number {
  return () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
}

const SPECS: SolidSpec[] = [
  ...KINDS.map((kind) => DEFAULT_SPECS[kind]),
  { kind: 'cuboid', a: 20, b: 4, c: 3 },
  { kind: 'pyramid', a: 12, h: 3 },
];

it.each(SPECS)('$kind $a: no letter covers another letter or a point', (spec) => {
  const solid = buildSolid(spec);
  const next = random(7);
  for (let i = 0; i < 150; i++) {
    // The first view is the one most people print; the others are any angle at all.
    const view = i < 50 ? startView(spec.kind) : { yaw: next() * 6.3, pitch: next() * 2.5 - 1.2 };
    const onPaper = (p: Parameters<typeof toScreen>[0]) =>
      toScreen(p, view, scaleOnPaper(solid), { width: SIZE, height: SIZE });
    const dots = newTask(solid, next).map((p) => onPaper(pointAt(solid, p)));
    const corners = solid.vertices.map(onPaper);
    const labels = [
      ...dots.map((anchor, j) => ({ text: 'PQR'[j]!, anchor })),
      ...corners.map((anchor, j) => ({ text: solid.labels[j]!, anchor })),
    ];
    const lines = solid.edges.map(({ a, b }) => [corners[a]!, corners[b]!] as const);
    const placed = placeLabels(labels, dots, lines, SIZE);
    const where = JSON.stringify(view);
    placed.forEach(({ text, at }, j) => {
      const room = roomFor(text);
      expect(at.x - room.x, where).toBeGreaterThanOrEqual(0);
      expect(at.x + room.x, where).toBeLessThanOrEqual(SIZE);
      expect(at.y - room.y, where).toBeGreaterThanOrEqual(0);
      expect(at.y + room.y, where).toBeLessThanOrEqual(SIZE);
      for (const d of dots) {
        const isOver = Math.abs(d.x - at.x) < room.x + DOT && Math.abs(d.y - at.y) < room.y + DOT;
        expect(isOver, `${text} on a point, ${where}`).toBe(false);
      }
      for (const other of placed.slice(j + 1)) {
        const its = roomFor(other.text);
        const isOver =
          Math.abs(other.at.x - at.x) < room.x + its.x && Math.abs(other.at.y - at.y) < room.y + its.y;
        expect(isOver, `${text} on ${other.text}, ${where}`).toBe(false);
      }
    });
  }
});
