import { describe, expect, it } from 'vitest';
import { sectionOf, type RoundPlane, type RoundSolid } from '../domain/roundSolids';
import { sheetQuestions } from './roundSheet';

const cone: RoundSolid = { kind: 'cone', r: 4, h: 8 };
const cylinder: RoundSolid = { kind: 'cylinder', r: 3, h: 8 };
const asked = (solid: RoundSolid, plane: RoundPlane) => {
  const section = sectionOf(solid, plane);
  return { kind: section.kind, questions: sheetQuestions(solid, section) };
};

describe('the questions on the sheet', () => {
  it('a cone’s whole ellipse: γ, the kind, the semi-axes and the area', () => {
    expect(asked(cone, { tilt: 30, at: 3 })).toEqual({ kind: 'ellipse', questions: ['gamma', 'kind', 'axes', 'area'] });
  });
  it('a level cut of a cone: γ, the kind, the radius and the area', () => {
    expect(asked(cone, { tilt: 0, at: 3 })).toEqual({ kind: 'circle', questions: ['gamma', 'kind', 'radius', 'area'] });
  });
  it('a parabola or a hyperbola has no area a pupil can work out: γ and the kind', () => {
    expect(asked({ kind: 'cone', r: 5, h: 5 }, { tilt: 45, at: 2 })).toEqual({ kind: 'parabola', questions: ['gamma', 'kind'] });
    expect(asked(cone, { tilt: 80, at: 3 })).toEqual({ kind: 'hyperbola', questions: ['gamma', 'kind'] });
  });
  it('a cut through the apex, or none at all, asks only the kind', () => {
    expect(asked(cone, { tilt: 80, at: 8 })).toEqual({ kind: 'triangle', questions: ['kind'] });
    expect(asked(cone, { tilt: 30, at: 8 })).toEqual({ kind: 'point', questions: ['kind'] });
    expect(asked(cone, { tilt: 90, at: 4 }).questions).toEqual(['kind']);
    expect(asked({ kind: 'sphere', R: 5 }, { tilt: 0, at: 10 })).toEqual({ kind: 'point', questions: ['kind'] });
  });
  it('a sphere: the kind, the radius and the area', () => {
    expect(asked({ kind: 'sphere', R: 13 }, { tilt: 0, at: 18 })).toEqual({ kind: 'circle', questions: ['kind', 'radius', 'area'] });
  });
  it('a cylinder: the semi-axes and area of a whole ellipse, only the kind of a part or a rectangle', () => {
    expect(asked(cylinder, { tilt: 30, at: 4 })).toEqual({ kind: 'ellipse', questions: ['kind', 'axes', 'area'] });
    expect(asked(cylinder, { tilt: 60, at: 4 })).toEqual({ kind: 'ellipsePart', questions: ['kind'] });
    expect(asked(cylinder, { tilt: 90, at: 1 })).toEqual({ kind: 'rectangle', questions: ['kind'] });
  });
});
