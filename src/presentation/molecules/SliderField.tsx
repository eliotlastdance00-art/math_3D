import { useId } from 'react';

interface Props {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  /** The value as written beside the slider. */
  shown: string;
  onChange: (value: number) => void;
}

/** A named slider with its value beside it; the arrow keys move it by one step. */
export function SliderField({ label, value, min, max, step, shown, onChange }: Props) {
  const id = useId();
  return (
    <div className="slider-field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        aria-valuetext={shown}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      <output htmlFor={id}>{shown}</output>
    </div>
  );
}
