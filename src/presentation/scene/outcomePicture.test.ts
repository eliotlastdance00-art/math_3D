import { describe, expect, it } from 'vitest';
import { outcomes } from '../../domain/probability';
import { length, type Vec3 } from '../../domain/vector';
import { toScene } from './matrixPicture';
import { backToFront, cellCentre, numberedEdges, outcomeRadius, visibleSides } from './outcomePicture';
import { nearness } from './surfacePicture';
import { toScreen, type View } from './view';

const DIE = [1, 2, 3, 4, 5, 6];
const COIN = [0, 1];

const views: View[] = [
  { yaw: -0.6, pitch: 0.42 },
  { yaw: 2.4, pitch: -0.7 },
  { yaw: 0, pitch: 0 },
  { yaw: 4, pitch: 1.35 },
];
const place = (view: View) => (p: Vec3) => toScreen(toScene(p), view, 1, { width: 0, height: 0 });

describe.each(views)('seen from yaw $yaw, pitch $pitch', (view) => {
  it('a cube is drawn after every one it can cover', () => {
    const order = backToFront(outcomes(DIE, 3), view);
    expect(order).toHaveLength(216);
    // Neighbours along each axis: the nearer one comes later.
    const at = new Map(order.map((outcome, i) => [String(outcome), i]));
    for (const [a, b, c] of outcomes(DIE, 3) as [number, number, number][]) {
      for (const next of [[a + 1, b, c], [a, b + 1, c], [a, b, c + 1]]) {
        const later = at.get(String(next));
        if (later === undefined) continue;
        const nearer = nearness(cellCentre(next, DIE), view) - nearness(cellCentre([a, b, c], DIE), view);
        if (Math.abs(nearer) > 1e-9) expect(Math.sign(later - at.get(String([a, b, c]))!)).toBe(Math.sign(nearer));
      }
    }
  });

  it('shows one to three sides, all looking at the viewer', () => {
    const sides = visibleSides(view);
    expect(sides.length).toBeGreaterThan(0);
    expect(sides.length).toBeLessThanOrEqual(3);
    for (const { normal } of sides) expect(nearness(normal, view)).toBeGreaterThan(0);
  });

  it.each([1, 2, 3].flatMap((count) => [{ count, values: DIE }, { count, values: COIN }]))('names the values on every axis inside the picture: %j', (box) => {
    const edges = numberedEdges(box, view, place(view));
    expect(edges.map(({ axis }) => axis)).toEqual([0, 1, 2].slice(0, box.count));
    for (const { axis, places, name } of edges) {
      expect(places.map((p) => p[axis])).toEqual(box.values === DIE ? [-2.5, -1.5, -0.5, 0.5, 1.5, 2.5] : [-0.5, 0.5]);
      for (const p of [...places, name]) expect(length(p)).toBeLessThan(outcomeRadius(box) + 0.3);
    }
  });
});

it('fewer dice make a flat board or a row through the middle', () => {
  expect(cellCentre([1], DIE)).toEqual([-2.5, 0, 0]);
  expect(cellCentre([6, 4], DIE)).toEqual([2.5, 0.5, 0]);
  expect(cellCentre([1, 6, 3], DIE)).toEqual([-2.5, 2.5, -0.5]);
  expect(cellCentre([0, 1, 1], COIN)).toEqual([-0.5, 0.5, 0.5]);
});
