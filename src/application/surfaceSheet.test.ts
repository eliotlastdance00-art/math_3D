import { describe, expect, it } from 'vitest';
import { parseFormula, type Formula } from '../domain/formula';
import { SQUARE } from '../domain/surface';
import { sheetLevels, tangentPlane } from './surfaceSheet';

const read = (text: string): Formula => {
  const parsed = parseFormula(text);
  if (!parsed.ok) throw new Error(text);
  return parsed.f;
};

describe('sheetLevels', () => {
  it('spreads three halves over the heights of the paraboloid', () => {
    // x² + y² on the square takes 0 to 8, cut at 4 like the picture.
    expect(sheetLevels(read('x^2 + y^2'), SQUARE)).toEqual([1, 2, 3]);
  });

  it('takes smaller steps for a low hill, and leaves out its top, which is a single point', () => {
    expect(sheetLevels(read('e^(-x^2 - y^2)'), SQUARE)).toEqual([0.25, 0.5, 0.75]);
  });

  it('reaches below zero for the saddle', () => {
    expect(sheetLevels(read('x^2 - y^2'), SQUARE)).toEqual([-2, 0, 2]);
  });

  it('takes steps of 0,1 for a nearly flat function, and gives none where nothing is defined', () => {
    // 0,1x takes −0,2 to 0,2.
    expect(sheetLevels(read('0.1x'), SQUARE)).toEqual([-0.1, 0, 0.1]);
    expect(sheetLevels(read('sqrt(-1 - x^2)'), SQUARE)).toEqual([]);
  });
});

describe('tangentPlane', () => {
  it('is the book example: z = x² − y² at (3; −2) gives 6(x − 3) − 4(y + 2) = z − 5', () => {
    expect(tangentPlane(read('x^2 - y^2'), 3, -2)).toEqual({ x0: 3, y0: -2, z0: 5, fx: 6, fy: 4, isExact: true });
  });

  it('marks rounded numbers', () => {
    const plane = tangentPlane(read('x^2 sin y'), 1, 0.5);
    expect(plane?.isExact).toBe(false);
    expect(plane?.fy).toBe(0.878);
  });

  it('is null where the function is not defined', () => {
    expect(tangentPlane(read('sqrt(x)'), -1, 0)).toBeNull();
  });

  it('is null at the tip of the cone', () => {
    expect(tangentPlane(read('sqrt(x^2 + y^2)'), 0, 0)).toBeNull();
    expect(tangentPlane(read('sqrt(x^2 + y^2)'), 1, 0)).toMatchObject({ fx: 1, fy: 0 });
  });

  it('is null where both partial derivatives exist but the surface still has a corner', () => {
    expect(tangentPlane(read('sqrt(abs(xy))'), 0, 0)).toBeNull();
  });
});
