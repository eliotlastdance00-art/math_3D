import { describe, expect, it } from 'vitest';
import { formatExact, formatNumber, workingLine } from './format';

describe('numbers as printed in a book', () => {
  it('have the minus sign, not a hyphen', () => {
    expect(formatNumber(-3, 'tk')).toBe('−3');
    expect(formatExact(-0.125, 'en')).toBe('−0.125');
  });

  it('have no minus on a zero', () => {
    expect(formatNumber(-0.04, 'tk')).toBe('0');
    expect(formatExact(-0.0001, 'tk')).toBe('0');
  });

  it('have the decimal mark of the language', () => {
    expect(formatNumber(2.5, 'ru')).toBe('2,5');
    expect(formatExact(2.5, 'en')).toBe('2.5');
  });
});

describe('a line of working', () => {
  it('has the language’s decimal mark and its name for the tangent', () => {
    expect(workingLine('γ = arctg(8/4) ≈ 63.4°', 'tk')).toBe('γ = arctg(8/4) ≈ 63,4°');
    expect(workingLine('γ = arctg(8/4) ≈ 63.4°', 'ru')).toBe('γ = arctg(8/4) ≈ 63,4°');
    expect(workingLine('γ = arctg(8/4) ≈ 63.4°', 'en')).toBe('γ = arctan(8/4) ≈ 63.4°');
    expect(workingLine('r·tg θ = 4·tg 60° ≈ 6.9', 'en')).toBe('r·tan θ = 4·tan 60° ≈ 6.9');
  });
});
