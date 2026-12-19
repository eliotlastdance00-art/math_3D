import { describe, expect, it } from 'vitest';
import { planeEquations, prettyFormula } from './surfaceText';

const show = (value: number) => String(value).replace('.', ',');

describe('prettyFormula', () => {
  it('writes powers, minus and roots as on paper', () => {
    expect(prettyFormula('x^2 - 2y^2 + xy')).toBe('x² − 2y² + xy');
    expect(prettyFormula('e^(-x^2 - y^2)')).toBe('e^(−x² − y²)');
    expect(prettyFormula('sqrt(x^2 + y^2)')).toBe('√(x² + y²)');
    expect(prettyFormula('x^25')).toBe('x^25');
  });
});

describe('planeEquations', () => {
  it('gives the book example: z = x² − y² at (3; −2; 5)', () => {
    const plane = { x0: 3, y0: -2, z0: 5, fx: 6, fy: 4, isExact: true };
    expect(planeEquations(plane, '=', show)).toEqual(['z − 5 = 6(x − 3) + 4(y + 2)', 'z = 6x + 4y − 5']);
  });

  it('leaves out zeros and ones', () => {
    const plane = { x0: 0, y0: 1, z0: 0, fx: -1, fy: 0, isExact: true };
    expect(planeEquations(plane, '=', show)).toEqual(['z = −x', 'z = −x']);
    const flat = { x0: 0, y0: 0, z0: 0, fx: 0, fy: 0, isExact: true };
    expect(planeEquations(flat, '=', show)).toEqual(['z = 0', 'z = 0']);
  });

  it('writes rounded numbers with ≈', () => {
    const plane = { x0: 1, y0: 0.5, z0: 0.479, fx: 0.959, fy: 0.878, isExact: false };
    expect(planeEquations(plane, '≈', show)).toEqual([
      'z − 0,479 ≈ 0,959(x − 1) + 0,878(y − 0,5)',
      'z ≈ 0,959x + 0,878y − 0,919',
    ]);
  });
});
