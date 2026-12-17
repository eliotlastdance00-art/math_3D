import { at } from '../domain/at';
import { cut, edgePoint, type EdgePoint } from '../domain/section';
import type { Solid, SolidKind } from '../domain/solids';

export type Points = readonly [EdgePoint, EdgePoint, EdgePoint];
export type PointIndex = 0 | 1 | 2;

/** Points move in half centimetres, so every length on the sheet is easy to draw. */
export const STEP = 0.5;

/** The nearest allowed step, never at the end of the edge. */
export function snapDistance(edgeLength: number, distance: number): number {
  // The small amount keeps 6 − 0.5 from becoming 5 when a length is 5.999999….
  const last = Math.floor((edgeLength - STEP) / STEP + 1e-6) * STEP;
  return Math.max(STEP, Math.min(last, Math.round(distance / STEP) * STEP));
}

const START: Record<SolidKind, readonly [string, string, string]> = {
  cube: ['C D', 'B B₁', 'D₁ A₁'],
  cuboid: ['A B', 'C C₁', 'D₁ A₁'],
  prism: ['A A₁', 'B B₁', 'C A'],
  pyramid: ['S A', 'B C', 'C D'],
  tetrahedron: ['A C', 'B C', 'B S'],
};

/** Three points half way along edges that share no face. */
export function startPoints(solid: Solid): Points {
  const [p, q, r] = START[solid.spec.kind];
  const middle = (edgeName: string): EdgePoint => {
    const [from, to] = edgeName.split(' ').map((label) => solid.labels.indexOf(label));
    const { edge } = edgePoint(solid, from ?? -1, to ?? -1, 0);
    const { length } = at(solid.edges, edge);
    return { edge, distance: snapDistance(length, length / 2) };
  };
  return [middle(p), middle(q), middle(r)];
}

/** The same points after the sizes changed: as far along their edges as before. */
export function carryPoints(from: Solid, to: Solid, points: Points): Points {
  // Solids of one kind have the same edges in the same order.
  const carry = ({ edge, distance }: EdgePoint): EdgePoint => {
    const { length } = at(to.edges, edge);
    return { edge, distance: snapDistance(length, (distance / at(from.edges, edge).length) * length) };
  };
  const [p, q, r] = points;
  return [carry(p), carry(q), carry(r)];
}

/** The new points, or `null` when they would give no section. */
export function replacePoint(
  solid: Solid,
  points: Points,
  index: PointIndex,
  next: EdgePoint,
): Points | null {
  const [p, q, r] = points;
  const moved: Points = index === 0 ? [next, q, r] : index === 1 ? [p, next, r] : [p, q, next];
  return cut(solid, moved).ok ? moved : null;
}

/** One step along the edge, away from its vertex `a` when `direction` is 1. */
export function slidePoint(solid: Solid, points: Points, index: PointIndex, direction: 1 | -1): Points {
  const { edge, distance } = points[index];
  const next = snapDistance(at(solid.edges, edge).length, distance + direction * STEP);
  return replacePoint(solid, points, index, { edge, distance: next }) ?? points;
}

/** To the middle of the next edge that still gives a section. */
export function hopPoint(solid: Solid, points: Points, index: PointIndex, direction: 1 | -1): Points {
  const count = solid.edges.length;
  for (let i = 1; i < count; i++) {
    const edge = (points[index].edge + direction * i + count) % count;
    const { length } = at(solid.edges, edge);
    const moved = replacePoint(solid, points, index, { edge, distance: snapDistance(length, length / 2) });
    if (moved) return moved;
  }
  return points;
}
