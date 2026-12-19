import { describe, expect, it } from 'vitest';
import { parseFormula } from '../domain/formula';
import { neighbourhood, terms } from '../domain/sequence';
import { SEQUENCE_PRESETS, sequencePresetOf } from './sequencePresets';

describe('SEQUENCE_PRESETS', () => {
  it('can all be read, with their limits', () => {
    for (const { formula, limit } of SEQUENCE_PRESETS) {
      expect(parseFormula(formula, ['n']).ok, formula).toBe(true);
      if (limit !== null) expect(parseFormula(limit, []).ok, limit).toBe(true);
    }
  });

  it('settle at the limit given, and only those with one', () => {
    for (const { formula, limit } of SEQUENCE_PRESETS) {
      const f = parseFormula(formula, ['n']);
      if (!f.ok) throw new Error(formula);
      const values = terms(f.f, 1000);
      const a = limit === null ? values[999]! : (parseFormula(limit, []) as { ok: true; f: (x: number, y: number) => number }).f(0, 0);
      expect(neighbourhood(values, a, 0.05).isSettled, formula).toBe(limit !== null);
    }
  });

  it('are recognised when typed with other spaces', () => {
    expect(sequencePresetOf('1+1/N')).toBe('book');
    expect(sequencePresetOf('1 + 2/n')).toBeNull();
  });
});
