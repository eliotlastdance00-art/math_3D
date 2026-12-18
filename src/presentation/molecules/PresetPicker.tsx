import { useId } from 'react';

const OWN = 'own';

interface Props<Name extends string> {
  label: string;
  own: string;
  options: readonly Name[];
  names: Record<Name, string>;
  /** The example on show, or null when the student typed their own. */
  value: Name | null;
  onPick: (name: Name) => void;
}

/** A plain select: compact on a phone, and every reader knows how it works. */
export function PresetPicker<Name extends string>({ label, own, options, names, value, onPick }: Props<Name>) {
  const id = useId();
  return (
    <div className="presets">
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        value={value ?? OWN}
        onChange={(event) => {
          const picked = options.find((name) => name === event.target.value);
          if (picked) onPick(picked);
        }}
      >
        {value === null && <option value={OWN}>{own}</option>}
        {options.map((name) => (
          <option key={name} value={name}>
            {names[name]}
          </option>
        ))}
      </select>
    </div>
  );
}
