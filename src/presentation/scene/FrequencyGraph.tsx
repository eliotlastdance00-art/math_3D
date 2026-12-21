import { useId } from 'react';
import type { Frequency } from '../../domain/probability';
import { niceTicks } from './sequencePicture';
import type { Size } from './view';

interface Props {
  path: readonly Frequency[];
  /** P(A), the dashed line. */
  probability: number;
  size: Size;
  label: string;
  show: (value: number) => string;
}

const ROOM = { left: 46, right: 44, top: 10, bottom: 26 };

/** The relative frequency W(A) after each throw, beside the probability it is expected near. */
export function FrequencyGraph({ path, probability, size, label, show }: Props) {
  const clip = useId();
  const { width, height } = size;
  const total = path.at(-1)?.n ?? 0;
  // Room for twice the probability: the jumps of the first throws may go off the top.
  const high = Math.min(1, Math.max(0.05, probability * 2));
  const right = width - ROOM.right;
  const bottom = height - ROOM.bottom;
  const x = (n: number) => ROOM.left + (n / Math.max(1, total)) * (right - ROOM.left);
  const y = (w: number) => bottom - (w / high) * (bottom - ROOM.top);
  return (
    <svg className="frequency-graph" width={width} height={height} role="img" aria-label={label}>
      <clipPath id={clip}>
        <rect x={ROOM.left} y={ROOM.top - 2} width={right - ROOM.left + 2} height={bottom - ROOM.top + 4} />
      </clipPath>
      {niceTicks(0, high).map((t) => (
        <g key={t} className="grid">
          <line x1={ROOM.left} y1={y(t)} x2={right} y2={y(t)} />
          <text x={ROOM.left - 8} y={y(t)} textAnchor="end">
            {show(t)}
          </text>
        </g>
      ))}
      <text x={ROOM.left} y={bottom + 16} textAnchor="middle">
        0
      </text>
      {total > 0 && (
        <text x={right} y={bottom + 16} textAnchor="middle">
          {total}
        </text>
      )}
      <line className="probability" x1={ROOM.left} y1={y(probability)} x2={right} y2={y(probability)} />
      <text className="probability-name" x={right + 6} y={y(probability)}>
        P(A)
      </text>
      <polyline clipPath={`url(#${clip})`} points={path.map(({ n, hits }) => `${x(n)},${y(hits / n)}`).join(' ')} />
      {path.length === 1 && <circle className="first" cx={x(1)} cy={Math.max(ROOM.top, y(path[0]!.hits))} r={4} />}
    </svg>
  );
}
