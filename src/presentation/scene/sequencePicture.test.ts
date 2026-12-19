import { describe, expect, it } from 'vitest';
import { heights, niceTicks, shownCount } from './sequencePicture';

describe('shownCount', () => {
  it('shows 40 terms, more to bring n₀ into sight, never past 200', () => {
    expect(shownCount(null)).toBe(40);
    expect(shownCount(10)).toBe(40);
    expect(shownCount(100)).toBe(130);
    expect(shownCount(1000)).toBe(200);
  });
});

describe('heights', () => {
  it('holds the terms and the band, with a margin', () => {
    const { low, high } = heights([2, 1.5, 1.2], { a: 1, epsilon: 0.1 });
    expect(low).toBeLessThan(0.9);
    expect(high).toBeGreaterThan(2);
  });

  it('opens up a constant sequence and skips undefined terms', () => {
    expect(heights([3, 3, NaN], null)).toEqual({ low: 1.84, high: 4.16 });
  });
});

describe('niceTicks', () => {
  it('gives round marks', () => {
    expect(niceTicks(0, 2.2)).toEqual([0, 0.5, 1, 1.5, 2]);
    expect(niceTicks(-1.1, 1.1)).toEqual([-1, -0.5, 0, 0.5, 1]);
    expect(niceTicks(0, 1700)).toEqual([0, 500, 1000, 1500]);
    expect(niceTicks(0.8, 1.3)).toEqual([0.8, 0.9, 1, 1.1, 1.2, 1.3]);
  });
});
