import { expect, it } from 'vitest';
import { startPoints } from '../../application/points';
import { measures } from '../../application/sizes';
import { DEFAULT_SPECS, KINDS } from '../../application/solids';
import { pointAt } from '../../domain/section';
import { buildSolid } from '../../domain/solids';
import { placeLetters } from './letterPlaces';
import { scaleFor, startView, toScreen } from './view';

const PHONE = { width: 360, height: 340 };
const DESKTOP = { width: 758, height: 500 };

it.each(KINDS)('%s: letters stay on the stage, off the points and off each other', (kind) => {
  const solid = buildSolid(DEFAULT_SPECS[kind]);
  for (const size of [PHONE, DESKTOP]) {
    const scale = scaleFor(solid, size);
    for (let turn = 0; turn < 6.3; turn += 0.35) {
      const view = { ...startView(kind), yaw: startView(kind).yaw + turn };
      const points = startPoints(solid).map((p) => toScreen(pointAt(solid, p), view, scale, size));
      const letters = placeLetters(measures(solid), points, view, scale, size);
      const where = `${size.width} px, turned ${turn}`;
      letters.forEach(({ at }, i) => {
        expect(at.x, where).toBeGreaterThan(20);
        expect(at.x, where).toBeLessThan(size.width - 20);
        expect(at.y, where).toBeGreaterThan(8);
        expect(at.y, where).toBeLessThan(size.height - 8);
        for (const p of points) expect(Math.hypot(p.x - at.x, p.y - at.y), where).toBeGreaterThan(18);
        for (const other of letters.slice(i + 1)) {
          expect(Math.hypot(other.at.x - at.x, other.at.y - at.y), where).toBeGreaterThan(22);
        }
      });
    }
  }
});

it('draws a line only for the height inside the pyramid', () => {
  const lined = KINDS.filter((kind) => {
    const solid = buildSolid(DEFAULT_SPECS[kind]);
    const letters = placeLetters(measures(solid), [], startView(kind), 20, DESKTOP);
    return letters.some(({ line }) => line !== null);
  });
  expect(lined).toEqual(['pyramid']);
});

it.each(KINDS.filter((kind) => kind !== 'pyramid'))('%s: at first every letter is off the solid', (kind) => {
  const solid = buildSolid(DEFAULT_SPECS[kind]);
  for (const size of [PHONE, DESKTOP]) {
    const scale = scaleFor(solid, size);
    const view = startView(kind);
    const points = startPoints(solid).map((p) => toScreen(pointAt(solid, p), view, scale, size));
    const corners = solid.vertices.map((v) => toScreen(v, view, scale, size));
    for (const { name, at } of placeLetters(measures(solid), points, view, scale, size)) {
      // Off a convex outline: some line through the letter has every corner on one side.
      const isOff = Array.from({ length: 180 }, (_, i) => (i * Math.PI) / 90).some((angle) =>
        corners.every((c) => (c.x - at.x) * Math.cos(angle) + (c.y - at.y) * Math.sin(angle) > 0),
      );
      expect(isOff, `${name} at ${size.width} px`).toBe(true);
    }
  }
});
