import { describe, expect, it } from 'vitest';
import { IDENTITY } from '../domain/matrix';
import { ENTRY_LIMITS, parseEntry, withEntry } from './entries';

describe('parseEntry', () => {
  it.each([
    ['2', 2],
    ['-3', -3],
    ['−3', -3],
    ['0,5', 0.5],
    ['0.5', 0.5],
    [' -10 ', -10],
    ['10', 10],
    ['-0', 0],
    [',5', 0.5],
    ['1,', 1],
  ])('reads %j as %d', (text, value) => {
    expect(parseEntry(text)).toBe(value);
  });

  it.each(['', '-', ',', 'abc', '10,5', '-11', '0,3', '1,25', '1e1', '2 3', '1,5,5', 'Infinity'])(
    'refuses %j',
    (text) => {
      expect(parseEntry(text)).toBeNull();
    },
  );

  it('allows −10 to 10 in steps of 0.5', () => {
    expect(ENTRY_LIMITS).toEqual({ min: -10, max: 10, step: 0.5 });
  });
});

describe('withEntry', () => {
  it('changes one number and keeps the rest', () => {
    const next = withEntry(IDENTITY, 1, 2, 4.5);
    expect(next).toEqual([
      [1, 0, 0],
      [0, 1, 4.5],
      [0, 0, 1],
    ]);
    expect(IDENTITY[1][2]).toBe(0);
  });
});
