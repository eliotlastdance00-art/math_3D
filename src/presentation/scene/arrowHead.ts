import type { ScreenPoint } from './view';

export const xy = ({ x, y }: ScreenPoint) => `${x},${y}`;

/** A triangle at `to`, pointing away from `from`; nothing when the line is too short to show one. */
export function head(from: ScreenPoint, to: ScreenPoint, size: number): string | null {
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  const length = Math.hypot(dx, dy);
  if (length < size) return null;
  const [ux, uy] = [dx / length, dy / length];
  const back = { x: to.x - ux * size, y: to.y - uy * size };
  const side = size * 0.45;
  return [to, { x: back.x - uy * side, y: back.y + ux * side }, { x: back.x + uy * side, y: back.y - ux * side }]
    .map(xy)
    .join(' ');
}

/** Where to write a letter: a little past the tip, in the direction of the line. */
export function beyond(from: ScreenPoint, to: ScreenPoint, gap: number): ScreenPoint {
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  const length = Math.hypot(dx, dy) || 1;
  return { x: to.x + (dx / length) * gap, y: to.y + (dy / length) * gap };
}
