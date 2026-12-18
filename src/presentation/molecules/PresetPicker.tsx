import { useId } from 'react';
import { PRESETS, type PresetName } from '../../application/presets';

const OWN = 'own';

interface Props {
  label: string;
  own: string;
  names: Record<PresetName, string>;
  /** The example on show, or null when the numbers were typed. */
  value: PresetName | null;
  onPick: (name: PresetName) => void;
}

/** A plain select: compact on a phone, and every reader knows how it works. */
export function PresetPicker({ label, own, names, value, onPick }: Props) {
  const id = useId();
  return (
    <div className="presets">
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        value={value ?? OWN}
        onChange={(event) => {
          const picked = PRESETS.find((preset) => preset.name === event.target.value);
          if (picked) onPick(picked.name);
        }}
      >
        {value === null && <option value={OWN}>{own}</option>}
        {PRESETS.map(({ name }) => (
          <option key={name} value={name}>
            {names[name]}
          </option>
        ))}
      </select>
    </div>
  );
}
