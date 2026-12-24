import { describe, expect, it } from 'vitest';
import { messages } from '../../i18n/messages';
import { givenText, signed, ruleText } from './roundText';

const t = messages.tk.round;
const n = (x: number) => String(Math.round(x * 10) / 10).replace('.', ',');

describe('Aýlanma texts', () => {
  it('writes = for a number shown exactly and ≈ for a rounded one', () => {
    expect(signed(n, 45)).toBe('= 45');
    expect(signed(n, 53.97)).toBe('≈ 54');
  });
  it('says γ ≈ 54° for the 8 × 11 cone, not = 54°', () => {
    expect(ruleText(t, n, { kind: 'cone', r: 8, h: 11 }, { tilt: 22, at: 5 })).toBe('θ = 22° < γ ≈ 54°: tekizlik emele getirijiden ýapgyt däl, egri ellips.');
    expect(ruleText(t, n, { kind: 'cone', r: 5, h: 5 }, { tilt: 45, at: 2 })).toBe('θ = γ = 45°: tekizlik bir emele getirijä parallel, egri parabola.');
    expect(ruleText(t, n, { kind: 'sphere', R: 5 }, { tilt: 0, at: 5 })).toBeNull();
  });
  it('gives the solid and the plane in words, the sphere’s plane by its distance from the centre', () => {
    expect(givenText(t, n, { kind: 'cone', r: 4, h: 8 }, { tilt: 30, at: 3 })).toBe('Konus: r = 4 sm, h = 8 sm. Tekizlik esas bilen 30° burç düzýär we oky 3 sm beýiklikde kesýär.');
    expect(givenText(t, n, { kind: 'sphere', R: 13 }, { tilt: 0, at: 8 })).toBe('Şar: R = 13 sm. Tekizlik merkezden d = 5 sm uzaklykda geçýär.');
    expect(givenText(t, n, { kind: 'cylinder', r: 3, h: 8 }, { tilt: 90, at: 1.5 })).toBe('Silindr: r = 3 sm, h = 8 sm. Tekizlik oka parallel we ondan 1,5 sm uzaklykda.');
  });
});
