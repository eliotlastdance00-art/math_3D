import { split, type Piece } from '../domain/pieces';
import { cut, type Section } from '../domain/section';
import type { Solid, SolidKind } from '../domain/solids';
import { dot, scale, type Vec3 } from '../domain/vector';
import type { Points } from './points';

/** A plane leaves at most one side on each face, so this is also the number of faces. */
export const MOST_SIDES: Record<SolidKind, number> = {
  cube: 6,
  cuboid: 6,
  prism: 5,
  pyramid: 5,
  tetrahedron: 4,
};

/** The numbers of sides a person can choose from. */
export const sideOptions = (kind: SolidKind): number[] =>
  Array.from({ length: MOST_SIDES[kind] - 2 }, (_, i) => i + 3);

export interface Pieces {
  section: Section;
  kept: Piece;
  removed: Piece;
  /** Where the cut face of `kept` looks; `removed` moves away in this direction. */
  facing: Vec3;
}

/**
 * The plane's normal turns over when the points change order, so the piece that
 * stays is chosen by direction: the one that looks most like `towards`.
 */
export function cutPieces(solid: Solid, points: Points, towards?: Vec3): Pieces {
  const result = cut(solid, points);
  if (!result.ok) throw new Error(`points must give a section: ${result.reason}`);
  const { section } = result;
  const { below, above } = split(solid, section);
  return !towards || dot(section.normal, towards) >= 0
    ? { section, kept: below, removed: above, facing: section.normal }
    : { section, kept: above, removed: below, facing: scale(section.normal, -1) };
}
