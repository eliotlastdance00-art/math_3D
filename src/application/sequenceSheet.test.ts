import { describe, expect, it } from 'vitest';
import { terms } from '../domain/sequence';
import { sequenceSheet } from './sequenceSheet';

describe('sequenceSheet', () => {
  it('has the first five terms and the least n₀', () => {
    const sheet = sequenceSheet(terms((n) => 1 + 1 / n, 1000), 1, 0.1);
    expect(sheet.first).toEqual([2, 1.5, 1 + 1 / 3, 1.25, 1.2]);
    expect(sheet.n0).toBe(10);
  });
  it('has no n₀ without a limit, or when the terms do not settle', () => {
    const values = terms((n) => (-1) ** n, 1000);
    expect(sequenceSheet(values, null, 0.1)).toMatchObject({ band: null, n0: null });
    expect(sequenceSheet(values, 1, 0.1).n0).toBeNull();
  });
});
