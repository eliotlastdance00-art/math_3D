import { chainSegments, levelSegments, SQUARE, type Point2 } from '../../domain/surface';
import type { Formula } from '../../domain/formula';
import { SHEET_CELLS } from '../../application/surfaceSheet';
import { head } from '../scene/arrowHead';
import type { ScreenPoint } from '../scene/view';
import { INK, SIZE } from './paper';

/** The square −2…2 in sheet units, with room round it for the axis letters. */
const SIDE = 300;
const MARGIN = (SIZE - SIDE) / 2;
const UNIT = SIDE / (SQUARE.to - SQUARE.from);
const GRID = '#b8b8b8';
/** Room round a label, in the book's units, beyond which a place is no better. */
const ENOUGH = 0.6;
/** One line style per level, so curves can be told apart even in black and white. */
const DASHES: readonly ([number, number] | null)[] = [null, [10, 6], [3, 5]];

const toPaper = ([x, y]: Point2): ScreenPoint => ({ x: MARGIN + (x - SQUARE.from) * UNIT, y: MARGIN + (SQUARE.to - y) * UNIT });

interface Props {
  f: Formula;
  /** Empty on the task sheet: the pupil draws the curves. */
  levels: readonly number[];
  show: (value: number) => string;
}

/** The xy plane seen from above, as in the book's figures of level curves. */
export function LevelMap({ f, levels, show }: Props) {
  const ticks = [-2, -1, 0, 1, 2];
  const pieces = levels.flatMap((c, level) =>
    chainSegments(levelSegments(f, c, SQUARE, SHEET_CELLS)).map((points) => ({ level, points })),
  );
  const labels = labelPlaces(pieces);
  const origin = toPaper([0, 0]);
  const xEnd = { x: MARGIN + SIDE + 22, y: origin.y };
  const yEnd = { x: origin.x, y: MARGIN - 22 };
  return (
    <g>
      <g stroke={GRID} strokeWidth="1">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={toPaper([t, -2]).x} y1={toPaper([t, -2]).y} x2={toPaper([t, 2]).x} y2={toPaper([t, 2]).y} />
            <line x1={toPaper([-2, t]).x} y1={toPaper([-2, t]).y} x2={toPaper([2, t]).x} y2={toPaper([2, t]).y} />
          </g>
        ))}
      </g>
      <g stroke={INK} strokeWidth="1.4">
        <line x1={MARGIN - 10} y1={origin.y} x2={xEnd.x} y2={xEnd.y} />
        <line x1={origin.x} y1={MARGIN + SIDE + 10} x2={yEnd.x} y2={yEnd.y} />
      </g>
      <polygon points={head(origin, xEnd, 12) ?? ''} fill={INK} />
      <polygon points={head(origin, yEnd, 12) ?? ''} fill={INK} />
      <g fontSize="17">
        <text x={xEnd.x - 4} y={xEnd.y + 24}>
          x
        </text>
        <text x={yEnd.x + 10} y={yEnd.y + 8}>
          y
        </text>
        {ticks
          .filter((t) => t !== 0)
          .map((t) => (
            <g key={t}>
              <text x={toPaper([t, 0]).x} y={origin.y + 20} textAnchor="middle">
                {show(t)}
              </text>
              <text x={origin.x - 8} y={toPaper([0, t]).y + 6} textAnchor="end">
                {show(t)}
              </text>
            </g>
          ))}
        <text x={origin.x - 8} y={origin.y + 20} textAnchor="end">
          0
        </text>
      </g>
      {pieces.map(({ level, points }, i) => (
        <g key={i} stroke={INK} strokeWidth="2.4" strokeLinecap="round">
          {dashed(points.map(toPaper), DASHES[level] ?? null).map(([p, q], j) => (
            <line key={j} x1={p.x} y1={p.y} x2={q.x} y2={q.y} />
          ))}
        </g>
      ))}
      {labels.map(({ level, at }, i) => {
        const p = toPaper(at);
        return (
          <text key={i} x={p.x} y={p.y + 6} fontSize="16" fontWeight="700" textAnchor="middle" stroke="#ffffff" strokeWidth="5" paintOrder="stroke">
            {`C = ${show(levels[level] ?? 0)}`}
          </text>
        );
      })}
    </g>
  );
}

/** Dashes laid along the whole piece, so they stay even however short its segments are. */
function dashed(points: readonly ScreenPoint[], pattern: readonly [number, number] | null): [ScreenPoint, ScreenPoint][] {
  const pairs = points.slice(1).map((q, i): [ScreenPoint, ScreenPoint] => [points[i]!, q]);
  if (!pattern) return pairs;
  const [on, off] = pattern;
  const out: [ScreenPoint, ScreenPoint][] = [];
  let walked = 0;
  for (const [p, q] of pairs) {
    const length = Math.hypot(q.x - p.x, q.y - p.y);
    const along = (d: number) => ({ x: p.x + ((q.x - p.x) * d) / length, y: p.y + ((q.y - p.y) * d) / length });
    let d = 0;
    while (d < length) {
      const phase = walked % (on + off);
      const isOn = phase < on;
      const step = Math.min(length - d, (isOn ? on : on + off) - phase);
      if (isOn) out.push([along(d), along(d + step)]);
      d += step;
      walked += step;
    }
  }
  return out;
}

/** Too short a piece is not named: its label would cover it. In the book's units. */
const NAMED_LENGTH = 0.8;
/** A label is about this wide and high, in the book's units. */
const LABEL = { width: 0.9, height: 0.3 };

/**
 * One label on each piece long enough, where it has most room: from the axes, the edge of the
 * square, the other curves and the labels already placed. Room past ENOUGH adds nothing.
 */
export function labelPlaces(pieces: readonly { level: number; points: readonly Point2[] }[]): { level: number; at: Point2 }[] {
  const placed: { level: number; at: Point2 }[] = [];
  const lengthOf = (points: readonly Point2[]) =>
    points.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - points[i]![0], p[1] - points[i]![1]), 0);
  // The space a label needs: wider than high.
  const gap = (p: Point2, q: Point2) => Math.max(Math.abs(p[0] - q[0]) / LABEL.width, Math.abs(p[1] - q[1]) / LABEL.height) * 0.5;
  pieces.forEach(({ level, points }, index) => {
    if (lengthOf(points) < NAMED_LENGTH) return;
    const others = pieces.filter((piece, j) => j !== index && piece.level !== level).flatMap((piece) => piece.points);
    let best: { at: Point2; room: number } | null = null;
    for (const at of points) {
      // Clear of the axes and the numbers along them: half a label to the side, a label's height below.
      const fromAxes = Math.min(Math.max(0, Math.abs(at[0]) - LABEL.width / 2), Math.max(0, Math.abs(at[1]) - LABEL.height / 2), ENOUGH);
      const fromEdge = Math.min(SQUARE.to - LABEL.width / 2 - Math.abs(at[0]), SQUARE.to - Math.abs(at[1])) * 1.4;
      const fromOthers = Math.min(Infinity, ...others.map((p) => Math.hypot(p[0] - at[0], p[1] - at[1])));
      const fromLabels = Math.min(Infinity, ...placed.map((label) => gap(label.at, at)));
      // A curve that lies on an axis (C = 0 of x² sin y) still gets a place away from the rest.
      const room = Math.min(fromEdge, fromOthers, fromLabels, ENOUGH) + fromAxes;
      if (!best || room > best.room) best = { at, room };
    }
    if (best) placed.push({ level, at: best.at });
  });
  return placed;
}
