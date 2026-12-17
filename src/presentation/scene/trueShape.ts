import type { Section } from '../../domain/section';
import { add, cross, dot, length, mean, sub, unit, type Vec3 } from '../../domain/vector';
import type { ScreenPoint } from './view';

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
