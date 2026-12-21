import { describe, expect, it } from 'vitest';
import { chainSegments, levelSegments, partialX, partialY, sampleGrid, sectionCurve, SQUARE } from './surface';

const bowl = (x: number, y: number) => x * x + y * y;

describe('partial derivatives', () => {
  it('match the rules of the book', () => {
    // f = x² sin y, f′x = 2x sin y, f′y = x² cos y [Aşyrow, II, § 7.3, 4-nji mysal].
    const f = (x: number, y: number) => x * x * Math.sin(y);
    expect(partialX(f, 1, Math.PI / 4)).toBeCloseTo(Math.SQRT2, 6);
    expect(partialY(f, 1, Math.PI / 4)).toBeCloseTo(Math.SQRT1_2, 6);
    expect(partialX(bowl, 1, 2)).toBeCloseTo(2, 6);
    expect(partialY(bowl, 1, 2)).toBeCloseTo(4, 6);
  });

  it('are NaN where the function is not defined nearby', () => {
    expect(partialX((x) => Math.sqrt(x), 0, 0)).toBeNaN();
  });

  it('are NaN at a corner, where the slopes from the two sides differ', () => {
    const cone = (x: number, y: number) => Math.sqrt(x * x + y * y);
    expect(partialX(cone, 0, 0)).toBeNaN();
    expect(partialY(cone, 0, 0)).toBeNaN();
    expect(partialX((x) => Math.abs(x), 0, 1)).toBeNaN();
    expect(partialX((x) => Math.abs(x), 0.1, 1)).toBeCloseTo(1, 6);
    // One step of the slider away from the tip the cone is smooth.
    expect(partialX(cone, 0.1, 0)).toBeCloseTo(1, 6);
    expect(partialY(cone, 0.1, 0)).toBeCloseTo(0, 6);
  });

  it('are NaN where the tangent is vertical, and at a hole', () => {
    expect(partialX((x) => Math.cbrt(x), 0, 0)).toBeNaN();
    expect(partialX((x) => Math.sqrt(Math.abs(x)), 0, 0)).toBeNaN();
    expect(partialX((x) => (x * x) / x, 0, 0)).toBeNaN();
  });

  it('are kept for smooth functions, however steep or wavy', () => {
    expect(partialX((x) => Math.sin(100 * x), 0, 0)).toBeCloseTo(100, 1);
    expect(partialX((x) => Math.exp(5 * x), 2, 0) / (5 * Math.exp(10))).toBeCloseTo(1, 5);
    expect(partialX((x) => x ** 3, 0, 0)).toBeCloseTo(0, 6);
    expect(partialX(() => 3, 0, 0)).toBe(0);
  });
});

describe('sampleGrid', () => {
  it('samples the square corner to corner', () => {
    const grid = sampleGrid(bowl, SQUARE, 4);
    expect(grid.xs).toEqual([-2, -1, 0, 1, 2]);
    expect(grid.z[0]?.[0]).toBe(8);
    expect(grid.z[2]?.[2]).toBe(0);
  });
});

describe('levelSegments', () => {
  it('the level curves of x² + y² are circles', () => {
    for (const c of [0.5, 1, 3]) {
      const segments = levelSegments(bowl, c, SQUARE, 60);
      expect(segments.length).toBeGreaterThan(20);
      for (const segment of segments) {
        for (const [x, y] of segment) expect(Math.hypot(x, y)).toBeCloseTo(Math.sqrt(c), 1);
      }
    }
  });

  it('the level curves of x² − y² are hyperbolas, through the saddle too', () => {
    const saddle = (x: number, y: number) => x * x - y * y;
    for (const segment of levelSegments(saddle, 1, SQUARE, 60)) {
      for (const [x, y] of segment) expect(x * x - y * y).toBeCloseTo(1, 1);
    }
    expect(levelSegments(saddle, 0, SQUARE, 61).length).toBeGreaterThan(0);
  });

  it('is empty where the surface never reaches the level, and skips undefined cells', () => {
    expect(levelSegments(bowl, -1, SQUARE, 40)).toEqual([]);
    const segments = levelSegments((x, y) => Math.log(x) + y, 0, SQUARE, 40);
    for (const segment of segments) for (const [x] of segment) expect(x).toBeGreaterThan(0);
  });
});

describe('sectionCurve', () => {
  it('the plane y = 1 cuts x² + y² in the parabola z = x² + 1', () => {
    const [run, ...rest] = sectionCurve(bowl, 'x', 1, SQUARE, 40);
    expect(rest).toEqual([]);
    expect(run).toHaveLength(41);
    for (const [x, y, z] of run ?? []) {
      expect(y).toBe(1);
      expect(z).toBeCloseTo(x * x + 1);
    }
  });
  it('breaks where the function is not defined', () => {
    expect(sectionCurve((x) => 1 / x, 'x', 0, SQUARE, 40)).toHaveLength(2);
    expect(sectionCurve((_, y) => Math.sqrt(y), 'y', 0, SQUARE, 40)[0]?.[0]?.[1]).toBe(0);
  });
});

describe('chainSegments', () => {
  it('joins the circle x² + y² = 1 into one closed piece', () => {
    const pieces = chainSegments(levelSegments((x, y) => x * x + y * y, 1, SQUARE, 24));
    expect(pieces).toHaveLength(1);
    const piece = pieces[0]!;
    const [first, last] = [piece[0]!, piece[piece.length - 1]!];
    expect(Math.hypot(first[0] - last[0], first[1] - last[1])).toBeLessThan(1e-6);
    for (const [x, y] of piece) expect(Math.hypot(x, y)).toBeCloseTo(1, 1);
  });

  it('keeps the two branches of the hyperbola x² − y² = 1 apart, each in order', () => {
    const pieces = chainSegments(levelSegments((x, y) => x * x - y * y, 1, SQUARE, 24));
    expect(pieces).toHaveLength(2);
    for (const piece of pieces) {
      const sides = new Set(piece.map(([x]) => Math.sign(x)));
      expect(sides.size).toBe(1);
      // In order: neighbours are close, so the piece does not jump about.
      for (let i = 1; i < piece.length; i++) {
        const [a, b] = [piece[i - 1]!, piece[i]!];
        expect(Math.hypot(a[0] - b[0], a[1] - b[1])).toBeLessThan(0.3);
      }
    }
  });
});
