import { at } from '../../domain/at';
import type { ScreenPoint } from '../scene/view';

const BOX = { width: 340, height: 200 };
/** Room around the shape for the lengths. */
const MARGIN = { x: 44, y: 28 };
const LABEL_GAP = 17;

interface Props {
  label: string;
  /** Corners, centred on zero, y down. */
  shape: readonly ScreenPoint[];
  /** `lengths[i]` belongs to the side from corner `i` to the next one. */
  lengths: readonly string[];
}

/** The section as it really is, not as it looks from an angle. */
export function TrueShape({ label, shape, lengths }: Props) {
  const xs = shape.map((p) => p.x);
  const ys = shape.map((p) => p.y);
  const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const scale = Math.min(
    (BOX.width - 2 * MARGIN.x) / (right - left),
    (BOX.height - 2 * MARGIN.y) / (bottom - top),
  );
  const corners = shape.map((p) => ({
    x: BOX.width / 2 + (p.x - (left + right) / 2) * scale,
    y: BOX.height / 2 + (p.y - (top + bottom) / 2) * scale,
  }));
  const centre = {
    x: corners.reduce((sum, p) => sum + p.x, 0) / corners.length,
    y: corners.reduce((sum, p) => sum + p.y, 0) / corners.length,
  };

  return (
    <svg className="true-shape" viewBox={`0 0 ${BOX.width} ${BOX.height}`} role="img" aria-label={label}>
      <polygon points={corners.map((p) => `${p.x},${p.y}`).join(' ')} />
      {corners.map((p, i) => {
        const { x, y } = outside(p, at(corners, (i + 1) % corners.length), centre);
        return (
          <text key={i} x={x} y={y}>
            {at(lengths, i)}
          </text>
        );
      })}
    </svg>
  );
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
