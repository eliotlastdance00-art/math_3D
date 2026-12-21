import { isNear } from '../../domain/sequence';
import { heights, niceTicks } from '../scene/sequencePicture';
import { INK, SIZE } from './paper';

const GRID = '#b8b8b8';
const TOP = 20;
const BOTTOM = 330;
const RIGHT = SIZE - 24;

interface Props {
  /** The terms that set the heights. */
  values: readonly number[];
  /** The task leaves the points to the pupil. */
  isBlank?: boolean;
  band: { a: number; epsilon: number } | null;
  n0: number | null;
  show: (value: number) => string;
}

/** The graph in black on white: terms in the neighbourhood are full points, those outside open ones. */
export function SequencePlot({ values, isBlank = false, band, n0, show }: Props) {
  const { low, high } = heights(values, band);
  const ticks = niceTicks(low, high);
  const count = values.length;
  // Room for the longest number beside the axis.
  const left = Math.max(44, 20 + Math.max(...ticks.map((t) => show(t).length)) * 9);
  const x = (n: number) => left + ((n - 0.5) / count) * (RIGHT - left);
  const y = (v: number) => TOP + ((high - v) / (high - low)) * (BOTTOM - TOP);
  const step = count <= 12 ? 1 : count <= 40 ? 10 : count <= 100 ? 20 : 50;
  const marks = Array.from({ length: Math.floor(count / step) }, (_, i) => (i + 1) * step);
  const r = count <= 12 ? 5 : count <= 40 ? 3.6 : 2.2;
  return (
    <g>
      {band && (
        <rect x={left} y={y(band.a + band.epsilon)} width={RIGHT - left} height={Math.max(1, y(band.a - band.epsilon) - y(band.a + band.epsilon))} fill="#e4e4e4" />
      )}
      <g stroke={GRID} strokeWidth="1">
        {ticks.map((t) => (
          <line key={t} x1={left} y1={y(t)} x2={RIGHT} y2={y(t)} />
        ))}
        {marks.map((n) => (
          <line key={n} x1={x(n)} y1={TOP} x2={x(n)} y2={BOTTOM} />
        ))}
      </g>
      <g stroke={INK} strokeWidth="1.4">
        <line x1={left} y1={TOP - 8} x2={left} y2={BOTTOM} />
        <line x1={left} y1={BOTTOM} x2={RIGHT + 8} y2={BOTTOM} />
        {band && <line x1={left} y1={y(band.a)} x2={RIGHT} y2={y(band.a)} strokeDasharray="8 5" />}
        {n0 !== null && n0 > 0 && n0 < count && <line x1={x(n0 + 0.5)} y1={TOP} x2={x(n0 + 0.5)} y2={BOTTOM} strokeDasharray="3 4" />}
      </g>
      <g fontSize="16">
        {ticks.map((t) => (
          <text key={t} x={left - 8} y={y(t) + 5} textAnchor="end">
            {show(t)}
          </text>
        ))}
        {marks.map((n) => (
          <text key={n} x={x(n)} y={BOTTOM + 21} textAnchor="middle">
            {n}
          </text>
        ))}
        <text x={RIGHT + 12} y={BOTTOM + 5}>
          n
        </text>
        {band && (
          <text x={RIGHT + 8} y={y(band.a) + 5} fontWeight="700">
            a
          </text>
        )}
      </g>
      {!isBlank &&
        values.map((v, i) =>
          Number.isFinite(v) ? (
            <circle
              key={i}
              cx={x(i + 1)}
              cy={y(v)}
              r={r}
              fill={band && !isNear(v, band.a, band.epsilon) ? '#ffffff' : INK}
              stroke={INK}
              strokeWidth="1.4"
            />
          ) : null,
        )}
    </g>
  );
}
