import type { Measure, SizeName } from '../../application/sizes';
import { toScreen, type ScreenPoint, type Size, type View } from './view';

export interface Letter {
  name: SizeName;
  text: string;
  /** The middle of the text. */
  at: ScreenPoint;
  /** Drawn only for a size that is not an edge. */
  line: readonly [ScreenPoint, ScreenPoint] | null;
}

/** Half the room a text takes, in pixels. */
const roomFor = (text: string) => ({ x: text.length * 4, y: 11 });
/** From the edge to the text. */
const GAP = 6;
/** In pixels: an edge seen almost end on is too short to carry a letter. */
const SHORTEST = 36;
const PENALTY = { covers: 1000, outside: 2000, short: 500 };

/**
 * Writes each size next to one of the edges that have it: outside the solid if
 * possible, and clear of the points, their names and the other letters.
 */
export function placeLetters(
  measures: readonly Measure[],
  points: readonly ScreenPoint[],
  view: View,
  scale: number,
  size: Size,
): Letter[] {
  const centre = { x: size.width / 2, y: size.height / 2 };
  const taken = points.flatMap((p) => [
    { ...p, reach: { x: 14, y: 14 } },
    { x: p.x + 22, y: p.y - 19, reach: { x: 9, y: 10 } },
  ]);

  return measures.map(({ name, value, segments, isInside }) => {
    const text = `${name} = ${value}`;
    const room = roomFor(text);
    const places = segments.flatMap(([from, to]) => {
      const a = toScreen(from, view, scale, size);
      const b = toScreen(to, view, scale, size);
      const span = Math.hypot(b.x - a.x, b.y - a.y);
      // Seen exactly end on, an edge has no direction; any will do.
      const normal = span < 1e-6 ? { x: 1, y: 0 } : { x: (b.y - a.y) / span, y: (a.x - b.x) / span };
      const away = GAP + Math.abs(normal.x) * room.x + Math.abs(normal.y) * room.y;
      return [0.5, 0.3, 0.7].flatMap((share) =>
        [1, -1].map((side) => {
          const at = {
            x: a.x + (b.x - a.x) * share + normal.x * away * side,
            y: a.y + (b.y - a.y) * share + normal.y * away * side,
          };
          const covers = taken.some(
            (t) => Math.abs(t.x - at.x) < t.reach.x + room.x && Math.abs(t.y - at.y) < t.reach.y + room.y,
          );
          const isOutside =
            at.x < room.x || at.x > size.width - room.x || at.y < room.y || at.y > size.height - room.y;
          // The farther out along its own normal, the surer the letter is off the solid.
          const out = ((at.x - centre.x) * normal.x + (at.y - centre.y) * normal.y) * side;
          const cost =
            (isInside ? 0 : -out) +
            Math.abs(share - 0.5) * 20 +
            (covers ? PENALTY.covers : 0) +
            (isOutside ? PENALTY.outside : 0) +
            (span < SHORTEST ? PENALTY.short : 0);
          return { at, cost, line: isInside ? ([a, b] as const) : null };
        }),
      );
    });
    const { at, line } = places.reduce((best, place) => (place.cost < best.cost ? place : best));
    taken.push({ ...at, reach: room });
    return { name, text, at, line };
  });
}
