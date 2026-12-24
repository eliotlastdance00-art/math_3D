import { useId, useState } from 'react';
import { parseSize, SIZE_LIMITS } from '../../application/sizes';
import { useI18n } from '../../i18n/I18nProvider';
import type { RoundSize } from '../pages/roundState';

interface Props {
  /** The sizes the solid has, each with its value and name. */
  sizes: readonly { name: RoundSize; label: string; value: number }[];
  onChange: (name: RoundSize, value: number) => void;
}

/** Whole centimetres, 2–20, as in Kesik: the solid changes only when the typed size is allowed. */
export function RoundSizeFields({ sizes, onChange }: Props) {
  const { m } = useI18n();
  const hint = useId();
  const [draft, setDraft] = useState<{ name: RoundSize; text: string } | null>(null);
  const isWrong = draft !== null && parseSize(draft.text) === null;

  const type = (name: RoundSize, text: string, current: number) => {
    setDraft({ name, text });
    const value = parseSize(text);
    if (value !== null && value !== current) onChange(name, value);
  };

  return (
    <div className="sizes" role="group" aria-label={m.round.sizeGroup}>
      {sizes.map(({ name, label, value }) => {
        const isTyped = draft?.name === name;
        return (
          <label key={name}>
            <span>{label}</span>
            <span>
              {name} =
              <input
                type="number"
                inputMode="numeric"
                {...SIZE_LIMITS}
                value={isTyped ? draft.text : value}
                aria-invalid={isTyped && isWrong}
                aria-describedby={isTyped && isWrong ? hint : undefined}
                onFocus={(event) => event.target.select()}
                onChange={(event) => type(name, event.target.value, value)}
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
