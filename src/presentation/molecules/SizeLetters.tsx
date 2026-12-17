import type { Letter } from '../scene/letterPlaces';

/** The sizes written on the drawing. Hidden from screen readers: the fields say the same. */
export function SizeLetters({ letters }: { letters: readonly Letter[] }) {
  return (
    <g className="letters" aria-hidden>
      {letters.map(({ name, text, at, line }) => (
        <g key={name}>
          {line && <line x1={line[0].x} y1={line[0].y} x2={line[1].x} y2={line[1].y} />}
          <text x={at.x} y={at.y}>
            {text}
          </text>
        </g>
      ))}
    </g>
  );
}
