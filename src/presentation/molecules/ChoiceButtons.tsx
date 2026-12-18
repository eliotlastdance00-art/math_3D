import { useId } from 'react';

interface Props {
  label: string;
  options: readonly string[];
  onChoose: (index: number) => void;
}

/** Answers written as text: numbers, yes and no, coordinates. Looks like Kesik's guesses. */
export function ChoiceButtons({ label, options, onChoose }: Props) {
  const id = useId();
  return (
    <div className="guesses choices" role="group" aria-labelledby={id}>
      <p id={id}>{label}</p>
      {options.map((option, index) => (
        <button key={option} type="button" onClick={() => onChoose(index)}>
          <span>{option}</span>
        </button>
      ))}
    </div>
  );
}
