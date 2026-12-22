import { at } from '../../domain/at';
import type { Section } from '../../domain/section';
import { add, cross, dot, length, mean, sub, unit, type Vec3 } from '../../domain/vector';
import type { ScreenPoint, Size } from './view';

const UP: Vec3 = [0, 1, 0];
const AWAY: Vec3 = [0, 0, -1];

/**
 * The section as it looks straight on, from the side `facing` points to.
 * What is higher on the solid is higher here too, so the two pictures agree.
 * In centimetres, centred on zero, y down.
 */
export function trueShape({ polygon }: Section, facing: Vec3): ScreenPoint[] {
  const inPlane = (v: Vec3) => add(v, facing, -dot(v, facing));
  const uphill = inPlane(UP);
  // A level section has no higher side.
  const up = unit(length(uphill) > 1e-6 ? uphill : inPlane(AWAY));
  const right = cross(up, facing);
  const centre = mean(polygon);
  return polygon.map((p) => ({
    x: dot(sub(p, centre), right),
    y: -dot(sub(p, centre), up),
  }));
}

/** Room around the shape for the lengths. */
const MARGIN = { x: 44, y: 28 };
const LABEL_GAP = 17;
/** From a corner out to its name. */
const NAME_GAP = 15;

/** Fits the shape into a box; `labels[i]` is the place for the length of side `i`, `names[i]` for the name of corner `i`. */
export function layoutShape(shape: readonly ScreenPoint[], box: Size) {
  const xs = shape.map((p) => p.x);
  const ys = shape.map((p) => p.y);
  const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const scale = Math.min(
    (box.width - 2 * MARGIN.x) / (right - left),
    (box.height - 2 * MARGIN.y) / (bottom - top),
  );
  const corners = shape.map((p) => ({
    x: box.width / 2 + (p.x - (left + right) / 2) * scale,
    y: box.height / 2 + (p.y - (top + bottom) / 2) * scale,
  }));
  const centre = {
    x: corners.reduce((sum, p) => sum + p.x, 0) / corners.length,
    y: corners.reduce((sum, p) => sum + p.y, 0) / corners.length,
  };
  const labels = corners.map((p, i) => outside(p, at(corners, (i + 1) % corners.length), centre));
  const names = corners.map(({ x, y }) => {
    const away = Math.hypot(x - centre.x, y - centre.y) || 1;
    return { x: x + ((x - centre.x) / away) * NAME_GAP, y: y + ((y - centre.y) / away) * NAME_GAP };
  });
  return { corners, labels, names };
}

/** A little way out from the middle of the side `a b`. */
function outside(a: ScreenPoint, b: ScreenPoint, centre: ScreenPoint): ScreenPoint {
  const middle = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  const size = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const normal = { x: (b.y - a.y) / size, y: (a.x - b.x) / size };
  const isOut = normal.x * (middle.x - centre.x) + normal.y * (middle.y - centre.y) > 0;
  const gap = isOut ? LABEL_GAP : -LABEL_GAP;
  return { x: middle.x + normal.x * gap, y: middle.y + normal.y * gap };
}
