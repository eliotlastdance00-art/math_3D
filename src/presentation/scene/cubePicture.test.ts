import { describe, expect, it } from 'vitest';
import { cubePicture, HEXAGON, TRIANGLE } from './cubePicture';

describe('cubePicture', () => {
  it('shows three faces, nine edges in front and three behind', () => {
    const picture = cubePicture(HEXAGON, 100, 4);
    expect(picture.faces).toHaveLength(3);
    expect(picture.edges.filter((edge) => edge.front)).toHaveLength(9);
    expect(picture.edges.filter((edge) => !edge.front)).toHaveLength(3);
  });

  it('fits the cube inside the square, margin included', () => {
    const { edges } = cubePicture(TRIANGLE, 64, 6);
    const values = edges.flatMap(({ from, to }) => [...from, ...to]);
    expect(Math.min(...values)).toBeGreaterThanOrEqual(6 - 1e-9);
    expect(Math.max(...values)).toBeLessThanOrEqual(58 + 1e-9);
  });

  it('cuts along the plane through the midpoints of six edges', () => {
    for (const corner of HEXAGON) expect(corner[0] + corner[1] + corner[2]).toBe(1.5);
    expect(cubePicture(HEXAGON, 100, 4).cut.split(' ')).toHaveLength(6);
  });
});
