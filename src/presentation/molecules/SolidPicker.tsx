import { KINDS } from '../../application/solids';
import type { SolidKind } from '../../domain/solids';
import { ToggleButton } from '../atoms/ToggleButton';

interface Props {
  label: string;
  names: Record<SolidKind, string>;
  value: SolidKind;
  onChange: (kind: SolidKind) => void;
}

export function SolidPicker({ label, names, value, onChange }: Props) {
  return (
    <div className="solids" role="group" aria-label={label}>
      {KINDS.map((kind) => (
        <ToggleButton key={kind} pressed={kind === value} onClick={() => onChange(kind)}>
          {names[kind]}
        </ToggleButton>
      ))}
    </div>
  );
}
