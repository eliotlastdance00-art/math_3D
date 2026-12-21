import { isNear } from '../../domain/sequence';
import { FEWEST_SHOWN, heights, niceTicks } from './sequencePicture';
import type { Size } from './view';

interface Props {
  values: readonly number[];
  /** The limit checked and its neighbourhood; null draws the terms alone. */
  band: { a: number; epsilon: number } | null;
  /** Drawn when the terms settle: for n > n₀ all are in the band. */
  n0: number | null;
  size: Size;
  label: string;
  show: (value: number) => string;
}

const ROOM = { left: 52, right: 30, top: 18, bottom: 36 };

/**
 * The terms as points (n; xₙ), and each also on the number line of the vertical axis: the book's
 * picture of a limit is the interval (a − ε; a + ε) holding all but finitely many terms.
 */
export function SequenceGraph({ values, band, n0, size, label, show }: Props) {
  const { width, height } = size;
  const { low, high } = heights(values, band);
  // No terms yet (a task before the guess): the empty axes of the first terms.
  const count = values.length || FEWEST_SHOWN;
  const x = (n: number) => ROOM.left + ((n - 0.5) / count) * (width - ROOM.left - ROOM.right);
  const y = (v: number) => ROOM.top + ((high - v) / (high - low)) * (height - ROOM.top - ROOM.bottom);
  const axisX = ROOM.left - 6;
  const bottom = height - ROOM.bottom;
  const nStep = count <= 40 ? 5 : count <= 100 ? 10 : 20;
  const nTicks = [1, ...Array.from({ length: Math.floor(count / nStep) }, (_, i) => (i + 1) * nStep)];
  const r = count <= 40 ? 5 : count <= 100 ? 3.5 : 2.6;
  const inside = (v: number) => band !== null && isNear(v, band.a, band.epsilon);
  const kind = (v: number) => (band === null ? 'term' : inside(v) ? 'term inside' : 'term outside');
  return (
    <svg className="sequence-graph" width={width} height={height} role="img" aria-label={label}>
      <g className="grid">
        {niceTicks(low, high).map((t) => (
          <g key={t}>
            <line x1={axisX} y1={y(t)} x2={width - ROOM.right} y2={y(t)} />
            <text className="tick" x={axisX - 8} y={y(t)} textAnchor="end">
              {show(t)}
            </text>
          </g>
        ))}
        {nTicks.map((n) => (
          <text key={n} className="tick" x={x(n)} y={bottom + 20} textAnchor="middle">
            {n}
          </text>
        ))}
      </g>
      {band && (
        <g className="band">
          <rect
            x={axisX}
            y={y(band.a + band.epsilon)}
            width={width - ROOM.right - axisX}
            height={Math.max(1, y(band.a - band.epsilon) - y(band.a + band.epsilon))}
          />
          <line className="limit" x1={axisX} y1={y(band.a)} x2={width - ROOM.right} y2={y(band.a)} />
        </g>
      )}
      <line className="axis" x1={axisX} y1={ROOM.top} x2={axisX} y2={bottom} />
      <line className="axis" x1={axisX} y1={bottom} x2={width - ROOM.right} y2={bottom} />
      <text className="axis-name" x={width - 8} y={bottom} textAnchor="end">
        n
      </text>
      {n0 !== null && n0 > 0 && n0 < count && (
        <g className="n0">
          <line x1={x(n0 + 0.5)} y1={ROOM.top} x2={x(n0 + 0.5)} y2={bottom} />
          <text x={x(n0 + 0.5) + 6} y={ROOM.top + 12}>{`n₀ = ${n0}`}</text>
        </g>
      )}
      {/* The number line: where each term falls on the vertical axis. */}
      <g className="projections">
        {values.map((v, i) =>
          Number.isFinite(v) && v >= low && v <= high ? (
            <line key={i} className={kind(v)} x1={axisX - 5} y1={y(v)} x2={axisX + 5} y2={y(v)} />
          ) : null,
        )}
      </g>
      <g className="terms">
        {values.map((v, i) =>
          Number.isFinite(v) ? <circle key={i} className={kind(v)} cx={x(i + 1)} cy={y(v)} r={r} /> : null,
        )}
      </g>
    </svg>
  );
}
