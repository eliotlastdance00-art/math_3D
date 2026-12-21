import type { Outcome } from '../../domain/probability';
import type { Box } from '../scene/outcomePicture';
import { INK, SIZE } from './paper';

const HEIGHT = 390;
/** Beside and under a table: its values and the names a and b. */
const LEFT = 22;
const BELOW = 24;
/** Above a table: c = 1. */
const ABOVE = 30;
const GAP = 6;
const LARGEST_CELL = 52;

export type Mark = 'full' | 'ring' | null;

interface Props {
  box: Box;
  /** The values as written. */
  names: readonly string[];
  /** Nothing is marked on the task: the pupil does it. */
  markOf?: (outcome: Outcome) => Mark;
}

/**
 * The cube of outcomes cut into layers, one table for each c: every cell can be coloured with a
 * pencil. Two dice are one table, one die a single row.
 */
export function OutcomeTables({ box: { count, values }, names, markOf = () => null }: Props) {
  const layers = count === 3 ? values.map((_, i) => i) : [null];
  const across = layers.length === 1 ? 1 : Math.ceil(Math.sqrt(layers.length));
  const down = Math.ceil(layers.length / across);
  const rows = count === 1 ? 1 : values.length;
  const cell = Math.floor(
    Math.min((SIZE - 8) / across - LEFT - GAP, ((HEIGHT / down - ABOVE - BELOW - GAP) * values.length) / rows, LARGEST_CELL * values.length) / values.length,
  );
  const [stepX, stepY] = [LEFT + GAP + cell * values.length, ABOVE + BELOW + GAP + cell * rows];
  // Large cells have room for larger values.
  const letters = cell < 24 ? 13 : 17;
  const start = { x: (SIZE - stepX * across) / 2, y: (HEIGHT - stepY * down) / 2 };

  return (
    <g fontSize={letters}>
      {layers.map((layer, i) => {
        const left = start.x + (i % across) * stepX + LEFT;
        const top = start.y + Math.floor(i / across) * stepY + ABOVE;
        const bottom = top + cell * rows;
        const middle = (index: number) => (index + 0.5) * cell;
        return (
          <g key={i}>
            {layer !== null && (
              <text x={left + (cell * values.length) / 2} y={top - 10} textAnchor="middle" fontWeight="700">
                {`c = ${names[layer]}`}
              </text>
            )}
            {values.flatMap((a, column) =>
              Array.from({ length: rows }, (_, row) => {
                const outcome = [a, ...(count > 1 ? [values[row]!] : []), ...(layer === null ? [] : [values[layer]!])];
                const mark = markOf(outcome);
                const [x, y] = [left + column * cell, bottom - (row + 1) * cell];
                return (
                  <g key={outcome.join()} transform={`translate(${x} ${y})`} className={mark ?? undefined}>
                    <rect width={cell} height={cell} fill={mark === 'full' ? '#a6a6a6' : '#ffffff'} stroke={INK} strokeWidth="1" />
                    {mark === 'ring' && <circle cx={cell / 2} cy={cell / 2} r={cell * 0.3} fill="none" stroke={INK} strokeWidth="1.8" />}
                  </g>
                );
              }),
            )}
            {names.map((name, index) => (
              <text key={name} x={left + middle(index)} y={bottom + letters + 2} textAnchor="middle">
                {name}
              </text>
            ))}
            <text x={left + cell * values.length + 5} y={bottom + letters + 2} fontWeight="700">
              a
            </text>
            {count > 1 && (
              <>
                {names.map((name, index) => (
                  <text key={name} x={left - 6} y={bottom - middle(index) + letters * 0.36} textAnchor="end">
                    {name}
                  </text>
                ))}
                <text x={left - 6} y={top - 5} textAnchor="end" fontWeight="700">
                  b
                </text>
              </>
            )}
          </g>
        );
      })}
    </g>
  );
}
