import { ToggleButton } from '../atoms/ToggleButton';

export type Mode = 'task' | 'free';
export const MODES: readonly Mode[] = ['task', 'free'];

interface Props<Option extends string> {
  label: string;
  options: readonly Option[];
  names: Record<Option, string>;
  value: Option;
  onChange: (option: Option) => void;
}

/** One choice of a few, as pills: task or free, and which cut. */
export function ModeSwitch<Option extends string>({ label, options, names, value, onChange }: Props<Option>) {
  return (
    <div className="modes" role="group" aria-label={label}>
      {options.map((option) => (
        <ToggleButton key={option} pressed={option === value} onClick={() => onChange(option)}>
          {names[option]}
        </ToggleButton>
      ))}
    </div>
  );
}
