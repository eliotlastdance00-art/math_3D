import { describe, expect, it } from 'vitest';
import { buildSolid } from '../domain/solids';
import { dot, scale } from '../domain/vector';
import { cutPieces, MOST_SIDES, sideOptions } from './cutting';
import { slidePoint, startPoints } from './points';
import { DEFAULT_SPECS, KINDS } from './solids';

describe.each(KINDS)('%s', (kind) => {
  const solid = buildSolid(DEFAULT_SPECS[kind]);
  const points = startPoints(solid);

  it('offers every possible answer, the right one among them', () => {
    const { section } = cutPieces(solid, points);
    expect(sideOptions(kind)).toContain(section.sides.length);
    expect(sideOptions(kind)[0]).toBe(3);
    expect(sideOptions(kind).at(-1)).toBe(MOST_SIDES[kind]);
    expect(MOST_SIDES[kind]).toBe(solid.faces.length);
  });

  it('keeps the piece whose cut face looks in the given direction', () => {
    const { section } = cutPieces(solid, points);
    for (const facing of [section.normal, scale(section.normal, -1)]) {
      const pieces = cutPieces(solid, points, facing);
      const cutFace = pieces.kept.faces.find((face) => face.isCut);
      expect(dot(cutFace!.normal, facing)).toBeCloseTo(1, 9);
      expect(dot(pieces.facing, facing)).toBeCloseTo(1, 9);
      expect(pieces.kept.volume + pieces.removed.volume).toBeCloseTo(solid.volume, 8);
    }
  });

  it('never swaps the pieces while a point moves in small steps', () => {
    let moving = points;
    let { facing } = cutPieces(solid, moving);
    for (let i = 0; i < 8; i++) {
      moving = slidePoint(solid, moving, 1, i < 4 ? 1 : -1);
      const next = cutPieces(solid, moving, facing);
      expect(dot(next.facing, facing)).toBeGreaterThan(0);
      facing = next.facing;
    }
  });
});
