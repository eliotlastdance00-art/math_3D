import { describe, expect, it } from 'vitest';
import { parseFormula, type Formula } from './formula';

const parsed = (text: string): Formula => {
  const result = parseFormula(text);
  if (!result.ok) throw new Error(`${text}: not read, at ${result.at}`);
  return result.f;
};
const at = (text: string, x: number, y: number) => parsed(text)(x, y);

describe('parseFormula', () => {
  it('reads the usual operations in the usual order', () => {
    expect(at('x^2 + y^2', 1, 2)).toBe(5);
    expect(at('1 + 2*3', 0, 0)).toBe(7);
    expect(at('(1 + 2)*3', 0, 0)).toBe(9);
    expect(at('8 / 4 / 2', 0, 0)).toBe(1);
    expect(at('2^3^2', 0, 0)).toBe(512);
    expect(at('x - y - 1', 5, 2)).toBe(2);
  });

  it('a minus in front of a power belongs to the whole power', () => {
    expect(at('-x^2', 3, 0)).toBe(-9);
    expect(at('2^-1', 0, 0)).toBe(0.5);
    expect(at('e^(-x^2-y^2)', 0, 0)).toBe(1);
  });

  it('reads multiplication without a sign, as written by hand', () => {
    expect(at('2x', 3, 0)).toBe(6);
    expect(at('xy', 2, 3)).toBe(6);
    expect(at('4x^2 + y^2', 1, 1)).toBe(5);
    expect(at('2 sin(x)', Math.PI / 2, 0)).toBe(2);
    expect(at('(x+1)(x-1)', 3, 0)).toBe(8);
    expect(at('x^2 sin y', 1, Math.PI / 2)).toBe(1);
    expect(at('1/2x', 4, 0)).toBe(2);
  });

  it('knows the functions and constants of the book', () => {
    expect(at('sin(x) cos(y)', Math.PI / 2, 0)).toBeCloseTo(1);
    expect(at('tg(x)', Math.PI / 4, 0)).toBeCloseTo(1);
    expect(at('tan x', Math.PI / 4, 0)).toBeCloseTo(1);
    expect(at('ctg(x)', Math.PI / 4, 0)).toBeCloseTo(1);
    expect(at('sqrt(x^2+y^2)', 3, 4)).toBe(5);
    expect(at('√(x)', 9, 0)).toBe(3);
    expect(at('ln(e)', 0, 0)).toBe(1);
    expect(at('exp(0) + abs(-2)', 0, 0)).toBe(3);
    expect(at('pi', 0, 0)).toBe(Math.PI);
    expect(at('π', 0, 0)).toBe(Math.PI);
  });

  it('takes the signs people type: comma, real minus, dot, ×, squares', () => {
    expect(at('0,5x', 4, 0)).toBe(2);
    expect(at('0.5x', 4, 0)).toBe(2);
    expect(at('x² − y²', 3, 1)).toBe(8);
    expect(at('x³', 2, 0)).toBe(8);
    expect(at('2·x × y', 1, 3)).toBe(6);
    expect(at('X^2 + Y', 2, 1)).toBe(5);
  });

  it('gives NaN or Infinity where the function is not defined, without failing', () => {
    expect(at('1/x', 0, 1)).toBe(Infinity);
    expect(at('sqrt(x)', -1, 0)).toBeNaN();
    expect(at('ln(x)', -1, 0)).toBeNaN();
  });

  it('says where a formula cannot be read', () => {
    expect(parseFormula('')).toEqual({ ok: false, at: 0 });
    expect(parseFormula('x +')).toEqual({ ok: false, at: 3 });
    expect(parseFormula('x + * y')).toEqual({ ok: false, at: 4 });
    expect(parseFormula('(x + y')).toEqual({ ok: false, at: 6 });
    expect(parseFormula('x + y)')).toEqual({ ok: false, at: 5 });
    expect(parseFormula('z + 1')).toEqual({ ok: false, at: 0 });
    expect(parseFormula('sin')).toEqual({ ok: false, at: 3 });
    expect(parseFormula('alert(1)').ok).toBe(false);
    expect(parseFormula('x$').ok).toBe(false);
    expect(parseFormula('1..2').ok).toBe(false);
  });

  it('refuses a formula too long to be typed by hand', () => {
    expect(parseFormula('x+'.repeat(200) + 'x').ok).toBe(false);
    expect(parseFormula('('.repeat(60) + 'x' + ')'.repeat(60)).ok).toBe(false);
  });
});

describe('parseFormula with the letter n', () => {
  const read = (text: string) => {
    const parsed = parseFormula(text, ['n']);
    if (!parsed.ok) throw new Error(`cannot read ${text}`);
    return (n: number) => parsed.f(n, 0);
  };

  it('reads the book’s sequences', () => {
    expect(read('1 + 1/n')(4)).toBe(1.25);
    expect(read('1/n^2')(3)).toBeCloseTo(1 / 9);
    expect(read('cos(n pi)')(3)).toBeCloseTo(-1);
    expect(read('1 + (-1)^n')(2)).toBe(2);
    expect(read('(1 + 1/n)^n')(1000)).toBeCloseTo(Math.E, 2);
    expect(read('sin n / n')(2)).toBeCloseTo(Math.sin(2) / 2);
  });

  it('does not take x or y as letters of a sequence', () => {
    expect(parseFormula('x + n', ['n']).ok).toBe(false);
    expect(parseFormula('n + y', ['n']).ok).toBe(false);
  });
});
