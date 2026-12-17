import type { ScreenPoint } from '../scene/view';

export interface Label {
  text: string;
  /** The corner or point it names. */
  anchor: ScreenPoint;
}
export interface PlacedLabel extends Label {
  /** The middle of the text. */
  at: ScreenPoint;
}
export type Line = readonly [ScreenPoint, ScreenPoint];

export const FONT_SIZE = 20;
export const DOT = 5;

/** Half the room a label takes. A small ₁ is half as wide as a letter. */
export const roomFor = (text: string) => ({
  x: ([...text].length - (text.includes('₁') ? 0.5 : 0)) * FONT_SIZE * 0.38 + 1,
  y: FONT_SIZE * 0.45,
});

const ANGLES = Array.from({ length: 24 }, (_, i) => (i * Math.PI) / 12);
const DISTANCES = [17, 22, 28, 35, 44, 55];
const COST = { covers: 1000, outside: 1000, onLine: 25, inward: 8 };

/**
 * Puts each name next to its corner or point, one after another: never on another
 * name or dot, and off the lines and outside the solid where there is room.
 */
export function placeLabels(
  labels: readonly Label[],
  dots: readonly ScreenPoint[],
  lines: readonly Line[],
  size: number,
): PlacedLabel[] {
  const placed: PlacedLabel[] = [];
  const centre = size / 2;
  for (const label of labels) {
    const { text, anchor } = label;
    const room = roomFor(text);
    const outward = Math.atan2(anchor.y - centre, anchor.x - centre);
    const isCovering = (at: ScreenPoint) =>
      dots.some((d) => Math.abs(d.x - at.x) < room.x + DOT + 1 && Math.abs(d.y - at.y) < room.y + DOT + 1) ||
      placed.some((other) => {
        const its = roomFor(other.text);
        return Math.abs(other.at.x - at.x) < room.x + its.x && Math.abs(other.at.y - at.y) < room.y + its.y;
      });

    let best = { at: anchor, cost: Infinity };
    for (const distance of DISTANCES) {
      for (const angle of ANGLES) {
        const at = { x: anchor.x + distance * Math.cos(angle), y: anchor.y + distance * Math.sin(angle) };
        const isOutside =
          at.x < room.x || at.x > size - room.x || at.y < room.y || at.y > size - room.y;
        const cost =
          distance -
          COST.inward * Math.cos(angle - outward) +
          COST.onLine * lines.filter((line) => crosses(line, at, room)).length +
          (isOutside ? COST.outside : 0) +
          (isCovering(at) ? COST.covers : 0);
        if (cost < best.cost) best = { at, cost };
      }
    }
    placed.push({ ...label, at: best.at });
  }
  return placed;
}

/** Does the line pass through the box around `at`? (Liang–Barsky clipping.) */
function crosses([a, b]: Line, at: ScreenPoint, room: { x: number; y: number }): boolean {
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  let [from, to] = [0, 1];
  for (const [step, gap] of [
    [-dx, a.x - (at.x - room.x)],
    [dx, at.x + room.x - a.x],
    [-dy, a.y - (at.y - room.y)],
    [dy, at.y + room.y - a.y],
  ] as const) {
    if (step === 0) {
      if (gap < 0) return false;
    } else if (step < 0) from = Math.max(from, gap / step);
    else to = Math.min(to, gap / step);
  }
  return from < to;
}
