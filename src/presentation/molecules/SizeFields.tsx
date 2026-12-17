import { useId, useState } from 'react';
import { parseSize, SIZE_LIMITS, sizeOf, SIZES, withSize, type SizeName } from '../../application/sizes';
import type { SolidSpec } from '../../domain/solids';
import { useI18n } from '../../i18n/I18nProvider';

interface Props {
  spec: SolidSpec;
  onChange: (spec: SolidSpec) => void;
}

export function SizeFields({ spec, onChange }: Props) {
  const { m } = useI18n();
  const hint = useId();
  /** What is being typed; the solid changes only when it is an allowed size. */
  const [draft, setDraft] = useState<{ name: SizeName; text: string } | null>(null);
  const isWrong = draft !== null && parseSize(draft.text) === null;

  const type = (name: SizeName, text: string) => {
    setDraft({ name, text });
    const value = parseSize(text);
    if (value !== null && value !== sizeOf(spec, name)) onChange(withSize(spec, name, value));
  };

  return (
    <div className="sizes" role="group" aria-label={m.sizeGroup}>
      {SIZES[spec.kind].map(({ name, meaning }) => {
        const isTyped = draft?.name === name;
        return (
          <label key={name}>
            <span>{m.sizeNames[meaning]}</span>
            <span>
              {name} =
              <input
                type="number"
                inputMode="numeric"
                {...SIZE_LIMITS}
                value={isTyped ? draft.text : sizeOf(spec, name)}
                aria-invalid={isTyped && isWrong}
                aria-describedby={isTyped && isWrong ? hint : undefined}
                onFocus={(event) => event.target.select()}
                onChange={(event) => type(name, event.target.value)}
                onBlur={() => setDraft(null)}
              />
              {m.unit}
            </span>
          </label>
        );
      })}
      {isWrong && (
        <p id={hint} role="alert">
          {m.sizeHint}
        </p>
      )}
    </div>
  );
}
