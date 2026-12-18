import { useId } from 'react';

interface Props {
  /** 0: the first cube; 1: the cube after the matrix. */
  value: number;
  label: string;
  start: string;
  end: string;
  play: string;
  onChange: (value: number) => void;
  onPlay: () => void;
  /** Before a guess: shown, so nothing moves when it opens, but not usable. */
  disabled?: boolean;
}

const STEPS = 100;

export function TransitionControl({ value, label, start, end, play, onChange, onPlay, disabled = false }: Props) {
  const id = useId();
  return (
    <div className="transition" aria-disabled={disabled || undefined}>
      <label htmlFor={id}>{label}</label>
      <div className="transition-row">
        <span aria-hidden="true">{start}</span>
        <input
          id={id}
          type="range"
          min={0}
          max={STEPS}
          disabled={disabled}
          value={Math.round(value * STEPS)}
          aria-valuetext={`${Math.round(value * 100)}%`}
          onChange={(event) => onChange(Number(event.target.value) / STEPS)}
        />
        <span aria-hidden="true">{end}</span>
      </div>
      <button type="button" className="play" disabled={disabled} onClick={onPlay}>
        {play}
      </button>
    </div>
  );
}
