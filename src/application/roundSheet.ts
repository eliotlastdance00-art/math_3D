/**
 * What the Aýlanma worksheet asks about the cut on show. Only what a pupil can work out by hand:
 * γ where the cone's curve is one of the conics, a radius or semi-axes and the area where the
 * section is a whole circle or ellipse (S = πr², S = πab).
 */
import type { RoundSection, RoundSolid, SectionKind } from '../domain/roundSolids';

export type RoundSheetQuestion = 'gamma' | 'kind' | 'radius' | 'axes' | 'area';

const CURVES: readonly SectionKind[] = ['circle', 'ellipse', 'ellipsePart', 'parabola', 'hyperbola'];

export function sheetQuestions(solid: RoundSolid, section: RoundSection): RoundSheetQuestion[] {
  const questions: RoundSheetQuestion[] = [];
  if (solid.kind === 'cone' && CURVES.includes(section.kind)) questions.push('gamma');
  questions.push('kind');
  if (section.axes && section.piTimes !== null) questions.push(section.kind === 'circle' ? 'radius' : 'axes', 'area');
  return questions;
}
