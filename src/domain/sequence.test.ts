import { describe, expect, it } from 'vitest';
import { parseFormula } from './formula';
import { monotony, neighbourhood, range, terms } from './sequence';

const of = (text: string, count = 1000) => {
  const parsed = parseFormula(text, ['n']);
  if (!parsed.ok) throw new Error(text);
  return terms(parsed.f, count);
};

describe('neighbourhood', () => {
  it('gives the book’s n₀ for 1 + 1/n: 10 for ε = 0,1 and 100 for ε = 0,01', () => {
    expect(neighbourhood(of('1 + 1/n'), 1, 0.1)).toMatchObject({ n0: 10, isSettled: true });
    expect(neighbourhood(of('1 + 1/n'), 1, 0.1).outside).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(neighbourhood(of('1 + 1/n'), 1, 0.01)).toMatchObject({ n0: 100, isSettled: true });
  });

  it('does not settle for a number that is not the limit, nor for cos nπ', () => {
    expect(neighbourhood(of('1 + 1/n'), 1.05, 0.01).isSettled).toBe(false);
    expect(neighbourhood(of('cos(n pi)'), 1, 0.5).isSettled).toBe(false);
  });

  it('counts an undefined term as outside', () => {
    expect(neighbourhood(of('1/(n - 3)', 20), 0, 0.5).outside).toContain(3);
  });
});

describe('monotony', () => {
  it('tells the kinds apart', () => {
    expect(monotony(of('1 + 1/n'))).toBe('decreasing');
    expect(monotony(of('(1 + 1/n)^n'))).toBe('increasing');
    expect(monotony(of('n^2'))).toBe('increasing');
    expect(monotony(of('cos(n pi)'))).toBe('none');
    expect(monotony(of('5'))).toBe('constant');
    expect(monotony([1, 1, 2, 3])).toBe('nonDecreasing');
    expect(monotony([3, 2, 2])).toBe('nonIncreasing');
  });
});

describe('range', () => {
  it('gives the least and greatest checked terms', () => {
    expect(range(of('1 + (-1)^n', 10))).toEqual({ low: 0, high: 2 });
    expect(range([NaN])).toBeNull();
  });
});

describe('monotony of powers', () => {
  const powers = (q: number) => monotony(terms((n) => q ** n, 1000));
  it('is strict though the terms overflow or fade to 0', () => {
    expect(powers(2)).toBe('increasing');
    expect(powers(3)).toBe('increasing');
    expect(powers(1 / 2)).toBe('decreasing');
    expect(powers(1 / 3)).toBe('decreasing');
    expect(powers(-2)).toBe('none');
  });
  it('takes rounding for none', () => {
    expect(monotony(terms((n) => Math.sin(n * Math.PI), 1000))).toBe('constant');
    expect(monotony(terms((n) => 1 + Math.sin(n * Math.PI), 1000))).toBe('constant');
  });
});
