import { SIDES, type Outcome } from '../../domain/probability';
import { add, type Vec3 } from '../../domain/vector';
import { nearness } from './surfacePicture';
import type { View } from './view';

type Axis = 0 | 1 | 2;
const AXES: readonly Axis[] = [0, 1, 2];
const MIDDLE = (SIDES + 1) / 2;

/** Half the side of a small cube; the cell around it is 1 wide, so neighbours never touch. */
export const HALF = { inside: 0.42, outside: 0.13 } as const;
/** From the box of cells to the numbers on its edge. */
const LABEL_GAP = 0.42;
/** The name of the die stands farther out, beside the middle of its numbers. */
const NAME_GAP = 1.15;

/** Where the outcome stands, the box of all of them centred on the origin. A missing die is a flat axis. */
export const cellCentre = (outcome: Outcome): Vec3 => {
  const along = (axis: Axis) => (axis < outcome.length ? outcome[axis]! - MIDDLE : 0);
  return [along(0), along(1), along(2)];
};

const halfBox = (axis: Axis, dice: number) => (axis < dice ? SIDES / 2 : 0.5);

/** Holds the cells and the numbers, whichever way the picture is turned. */
export const outcomeRadius = (dice: number): number =>
  Math.hypot(halfBox(0, dice), halfBox(1, dice), halfBox(2, dice)) + 0.6;

const unitAlong = (axis: Axis, value = 1): Vec3 => [axis === 0 ? value : 0, axis === 1 ? value : 0, axis === 2 ? value : 0];

/**
 * From the back to the front. In a grid of cells one can only cover another that is not nearer
 * along any axis, so sorting axis by axis is exact, whatever the sizes of the cubes.
 */
export function backToFront(all: readonly Outcome[], view: View): Outcome[] {
  const signs = AXES.map((axis) => Math.sign(nearness(unitAlong(axis), view)));
  return [...all].sort((p, q) => {
    for (const axis of AXES) {
      const step = ((p[axis] ?? 0) - (q[axis] ?? 0)) * signs[axis]!;
      if (step !== 0) return step;
    }
    return 0;
  });
}

export interface CubeSide {
  normal: Vec3;
  /** Corners of a cube with half side 1. */
  corners: Vec3[];
}

/** The sides that look at the viewer: three at most, the same for every small cube. */
export function visibleSides(view: View): CubeSide[] {
  return AXES.flatMap((axis) => {
    const facing = nearness(unitAlong(axis), view);
    if (Math.abs(facing) < 1e-9) return [];
    const normal = unitAlong(axis, Math.sign(facing));
    const [u, w] = AXES.filter((other) => other !== axis) as [Axis, Axis];
    const corners = [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([p, q]) =>
      add(add(normal, unitAlong(u, p)), unitAlong(w, q)),
    );
    return [{ normal, corners }];
  });
}

export interface NumberedEdge {
  axis: Axis;
  /** Places of 1 … 6. */
  numbers: Vec3[];
  /** The name of the die. */
  name: Vec3;
}

/**
 * The edge of the box where each die's numbers stand. Of the edges on the outline of the box,
 * where no cube is behind or before the numbers, the lowest on the screen; for the upright
 * axis the leftmost. `place` gives screen coordinates, y down.
 */
export function numberedEdges(dice: number, view: View, place: (p: Vec3) => { x: number; y: number }): NumberedEdge[] {
  return AXES.slice(0, dice).map((axis) => {
    const [u, w] = AXES.filter((other) => other !== axis) as [Axis, Axis];
    const facing = nearness(unitAlong(u), view) * nearness(unitAlong(w), view);
    const middles = [[1, 1], [1, -1], [-1, 1], [-1, -1]].flatMap(([p, q]) =>
      // On the outline one side of the edge looks at the viewer and the other away.
      p! * q! * facing <= 1e-12
        ? [(gap: number) => add(unitAlong(u, p! * (halfBox(u, dice) + gap)), unitAlong(w, q! * (halfBox(w, dice) + gap)))]
        : [],
    );
    const rank = (p: Vec3) => (axis === 2 ? -place(p).x : place(p).y);
    const middle = middles.reduce((best, at) => (rank(at(LABEL_GAP)) > rank(best(LABEL_GAP)) ? at : best));
    const numbers = Array.from({ length: SIDES }, (_, i) => add(middle(LABEL_GAP), unitAlong(axis, i + 1 - MIDDLE)));
    return { axis, numbers, name: middle(NAME_GAP) };
  });
}
