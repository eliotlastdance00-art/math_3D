import { ToggleButton } from '../atoms/ToggleButton';

export type Mode = 'task' | 'free';
const MODES: readonly Mode[] = ['task', 'free'];

interface Props {
  label: string;
  names: Record<Mode, string>;
  value: Mode;
  onChange: (mode: Mode) => void;
}

export function ModeSwitch({ label, names, value, onChange }: Props) {
  return (
    <div className="modes" role="group" aria-label={label}>
      {MODES.map((mode) => (
        <ToggleButton key={mode} pressed={mode === value} onClick={() => onChange(mode)}>
          {names[mode]}
        </ToggleButton>
      ))}
    </div>
  );
}
