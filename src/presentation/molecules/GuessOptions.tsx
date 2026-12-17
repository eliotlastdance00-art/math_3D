interface Option {
  sides: number;
  name: string;
}

interface Props {
  label: string;
  options: readonly Option[];
  onGuess: (sides: number) => void;
}

export function GuessOptions({ label, options, onGuess }: Props) {
  return (
    <div className="guesses" role="group" aria-labelledby="guess-label">
      <p id="guess-label">{label}</p>
      {options.map(({ sides, name }) => (
        <button key={sides} type="button" onClick={() => onGuess(sides)}>
          <svg viewBox="-14 -14 28 28" aria-hidden>
            <polygon points={regularPolygon(sides, 12)} />
          </svg>
          <span>{name}</span>
        </button>
      ))}
    </div>
  );
}

/** Standing on a side, as it is drawn in books. */
function regularPolygon(sides: number, radius: number): string {
  return Array.from({ length: sides }, (_, i) => {
    const angle = Math.PI / 2 + (Math.PI * (2 * i + 1)) / sides;
    return `${radius * Math.cos(angle)},${radius * Math.sin(angle)}`;
  }).join(' ');
}
