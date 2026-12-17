import { expect, it } from 'vitest';
import { wrap } from './wrap';

it('breaks between words and loses nothing', () => {
  const text = 'P, Q, R nokatlardan geçýän kesigi gur we meýdanyny tap.';
  const lines = wrap(text, 20);
  expect(lines.join(' ')).toBe(text);
  for (const line of lines) expect(line.length).toBeLessThanOrEqual(20);
});

it('keeps short text, long words and nothing at all', () => {
  expect(wrap('kub', 20)).toEqual(['kub']);
  expect(wrap('a параллелепипеда b', 5)).toEqual(['a', 'параллелепипеда', 'b']);
  expect(wrap('', 5)).toEqual([]);
});

it.each([
  ['Parallelepipedde AB = 8 sm, BC = 5 sm, AA₁ = 4 sm.', ['AB = 8 sm,', 'BC = 5 sm,', 'AA₁ = 4 sm.']],
  ['Площадь ≈ 46,8 см² и высота 6 см.', ['Площадь ≈ 46,8 см²', '6 см.']],
])('never breaks a formula: %s', (text, formulas) => {
  for (let most = 1; most < 60; most++) {
    const lines = wrap(text, most).map((line) => line.replaceAll('\u00a0', ' '));
    for (const formula of formulas) expect(lines.some((line) => line.includes(formula)), `${most}`).toBe(true);
  }
});
