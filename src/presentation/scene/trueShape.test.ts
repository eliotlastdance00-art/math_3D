import { expect, it } from 'vitest';
import { cutPieces } from '../../application/cutting';
import { startPoints } from '../../application/points';
import { DEFAULT_SPECS, KINDS } from '../../application/solids';
import { edgePoint } from '../../domain/section';
import { buildSolid } from '../../domain/solids';
import { scale } from '../../domain/vector';
import { trueShape } from './trueShape';

it.each(KINDS)('%s: keeps every side length, from either side', (kind) => {
  const solid = buildSolid(DEFAULT_SPECS[kind]);
  const { section } = cutPieces(solid, startPoints(solid));
  for (const facing of [section.normal, scale(section.normal, -1)]) {
    const shape = trueShape(section, facing);
    shape.forEach((p, i) => {
      const q = shape[(i + 1) % shape.length]!;
      expect(Math.hypot(q.x - p.x, q.y - p.y)).toBeCloseTo(section.sides[i]!, 9);
    });
  }
});

it('puts what is higher on the solid higher in the picture', () => {
  const cube = buildSolid(DEFAULT_SPECS.cube);
  const { section, facing } = cutPieces(cube, startPoints(cube));
  const shape = trueShape(section, facing);
  const highest = (heights: number[]) => heights.indexOf(Math.max(...heights));
  const top = highest(shape.map((p) => -p.y));
  expect(section.polygon[top]![1]).toBeCloseTo(Math.max(...section.polygon.map((p) => p[1])), 9);
});

it('draws a level section too', () => {
  const cube = buildSolid(DEFAULT_SPECS.cube);
  const up = (bottom: number) => edgePoint(cube, bottom, bottom + 4, 3);
  const { section, facing } = cutPieces(cube, [up(0), up(1), up(2)]);
  for (const { x, y } of trueShape(section, facing)) {
    expect(Math.abs(x)).toBeCloseTo(3, 9);
    expect(Math.abs(y)).toBeCloseTo(3, 9);
  }
});
