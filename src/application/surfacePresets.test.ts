import { describe, expect, it } from 'vitest';
import { parseFormula } from '../domain/formula';
import { formulaOf, SURFACE_PRESETS, surfacePresetOf } from './surfacePresets';

describe('surface presets', () => {
  it('every example can be read', () => {
    for (const { formula } of SURFACE_PRESETS) expect(parseFormula(formula).ok, formula).toBe(true);
  });
  it('a typed formula is found again, whatever its spaces', () => {
    expect(surfacePresetOf('x^2+y^2')).toBe('bowl');
    expect(surfacePresetOf(' X^2 - Y^2 ')).toBe('saddle');
    expect(surfacePresetOf('x^2 + y^3')).toBeNull();
    expect(formulaOf('book')).toBe('x^2 sin y');
  });
});
