import { at } from '../../domain/at';
import { layoutShape } from '../scene/trueShape';
import type { ScreenPoint } from '../scene/view';

const BOX = { width: 340, height: 200 };

interface Props {
  label: string;
  /** Corners, centred on zero, y down. */
  shape: readonly ScreenPoint[];
  /** `lengths[i]` belongs to the side from corner `i` to the next one. */
  lengths: readonly string[];
  /** Names of the corners: given with the solution, together with the diagonals from the first. */
  corners?: readonly string[] | undefined;
}

/** The section as it really is, not as it looks from an angle. */
export function TrueShape({ label, shape, lengths, corners: names }: Props) {
  const { corners, labels, names: places } = layoutShape(shape, BOX);
  return (
    <svg className="true-shape" viewBox={`0 0 ${BOX.width} ${BOX.height}`} role="img" aria-label={label}>
      <polygon points={corners.map((p) => `${p.x},${p.y}`).join(' ')} />
      {names && (
        <g className="split">
          {corners.slice(2, -1).map(({ x, y }, i) => (
            <line key={i} x1={at(corners, 0).x} y1={at(corners, 0).y} x2={x} y2={y} />
          ))}
          {places.map(({ x, y }, i) => (
            <text key={i} x={x} y={y}>
              {at(names, i)}
            </text>
          ))}
        </g>
      )}
      {labels.map(({ x, y }, i) => (
        <text key={i} x={x} y={y}>
          {at(lengths, i)}
        </text>
      ))}
    </svg>
  );
}
