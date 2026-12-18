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
}

const STEPS = 100;

export function TransitionControl({ value, label, start, end, play, onChange, onPlay }: Props) {
  const id = useId();
  return (
    <div className="transition">
      <label htmlFor={id}>{label}</label>
      <div className="transition-row">
        <span aria-hidden="true">{start}</span>
        <input
          id={id}
          type="range"
          min={0}
          max={STEPS}
          value={Math.round(value * STEPS)}
          aria-valuetext={`${Math.round(value * 100)}%`}
          onChange={(event) => onChange(Number(event.target.value) / STEPS)}
        />
        <span aria-hidden="true">{end}</span>
      </div>
      <button type="button" className="play" onClick={onPlay}>
        {play}
      </button>
    </div>
  );
}
