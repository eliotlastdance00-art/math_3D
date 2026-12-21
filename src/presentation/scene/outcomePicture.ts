import type { Outcome } from '../../domain/probability';
import { add, type Vec3 } from '../../domain/vector';
import { nearness } from './surfacePicture';
import type { View } from './view';

type Axis = 0 | 1 | 2;
const AXES: readonly Axis[] = [0, 1, 2];

/** The solid of all the outcomes: `count` axes, on each the values one die or coin can show. */
export interface Box {
  count: number;
  /** Consecutive whole numbers. */
  values: readonly number[];
}

/** Half the side of a small cube; the cell around it is 1 wide, so neighbours never touch. */
export const HALF = { inside: 0.42, outside: 0.13 } as const;
/** From the box of cells to the values on its edge. */
const LABEL_GAP = 0.42;
/** The name of the die stands farther out, beside the middle of its numbers. */
const NAME_GAP = 1.15;
/** The cells of coins are few and drawn large: the same room on the screen is less of a cell. */
const room = ({ values }: Box) => Math.min(1, values.length / 4);

const fromMiddle = (value: number, values: readonly number[]) => value - (values[0]! + values[values.length - 1]!) / 2;

/** Where the outcome stands, the box of all of them centred on the origin. A missing die is a flat axis. */
export const cellCentre = (outcome: Outcome, values: readonly number[]): Vec3 => {
  const along = (axis: Axis) => (axis < outcome.length ? fromMiddle(outcome[axis]!, values) : 0);
  return [along(0), along(1), along(2)];
};

const halfBox = (axis: Axis, { count, values }: Box) => (axis < count ? values.length / 2 : 0.5);

/** Holds the cells and the numbers, whichever way the picture is turned. */
export const outcomeRadius = (box: Box): number =>
  Math.hypot(halfBox(0, box), halfBox(1, box), halfBox(2, box)) + 0.6;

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
  /** Places of the values, in their order. */
  places: Vec3[];
  /** Place of the name, a, b or c. */
  name: Vec3;
}

/**
 * The edge of the box where the values of each die or coin stand. Of the edges on the outline of the box,
 * where no cube is behind or before the values, the lowest on the screen; for the upright
 * axis the leftmost. `place` gives screen coordinates, y down.
 */
export function numberedEdges(box: Box, view: View, place: (p: Vec3) => { x: number; y: number }): NumberedEdge[] {
  return AXES.slice(0, box.count).map((axis) => {
    const [u, w] = AXES.filter((other) => other !== axis) as [Axis, Axis];
    const facing = nearness(unitAlong(u), view) * nearness(unitAlong(w), view);
    const middles = [[1, 1], [1, -1], [-1, 1], [-1, -1]].flatMap(([p, q]) =>
      // On the outline one side of the edge looks at the viewer and the other away.
      p! * q! * facing <= 1e-12
        ? [(gap: number) => add(unitAlong(u, p! * (halfBox(u, box) + gap * room(box))), unitAlong(w, q! * (halfBox(w, box) + gap * room(box))))]
        : [],
    );
    const rank = (p: Vec3) => (axis === 2 ? -place(p).x : place(p).y);
    const middle = middles.reduce((best, at) => (rank(at(LABEL_GAP)) > rank(best(LABEL_GAP)) ? at : best));
    const places = box.values.map((value) => add(middle(LABEL_GAP), unitAlong(axis, fromMiddle(value, box.values))));
    return { axis, places, name: middle(NAME_GAP) };
  });
}
