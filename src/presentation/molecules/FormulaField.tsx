import { useId, useLayoutEffect, useRef, useState } from 'react';
import { parseFormula } from '../../domain/formula';

interface Props {
  label: string;
  hint: string;
  /** The formula shown: the student's text while typing, else the example's. */
  value: string;
  /** Called with every text that can be read; an unreadable one is only marked. */
  onChange?: (text: string) => void;
  /** A task's formula: shown, not typed. */
  readOnly?: boolean;
  /** Written before the field, as on the board: "z =", "xₙ =", "a =". */
  name?: string;
  /** The letters the formula may use: x and y for z = f(x, y), n for a sequence, none for a number. */
  variables?: readonly string[];
}

/**
 * "z =" and the formula, as on the board. A plain text field: the phone keyboards for numbers
 * have no letters, and the one for decimals no minus (WebKit bug 193825).
 */
export function FormulaField({ label, hint, value, onChange, readOnly = false, name = 'z =', variables }: Props) {
  const id = useId();
  const hintId = useId();
  // A draft belongs to the formula it was typed over: a picked example replaces it.
  const [draft, setDraft] = useState<{ text: string; over: string } | null>(null);
  const typed = draft?.over === value ? draft.text : null;
  const text = typed ?? value;
  const isWrong = typed !== null && !parseFormula(typed, variables).ok;
  return (
    <div className="formula">
      <label htmlFor={id} className="formula-name">
        <span aria-hidden="true">{name}</span>
        <span className="visually-hidden">{label}</span>
      </label>
      {readOnly ? (
        <GivenFormula id={id} text={value} />
      ) : (
        <input
          id={id}
          className="formula-text"
          value={text}
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          aria-invalid={isWrong}
          aria-describedby={isWrong ? hintId : undefined}
          onChange={(event) => {
            const next = event.target.value;
            if (parseFormula(next, variables).ok) {
              setDraft(null);
              onChange?.(next);
            } else setDraft({ text: next, over: value });
          }}
        />
      )}
      {isWrong && (
        <p id={hintId} role="alert" className="entry-hint">
          {hint}
        </p>
      )}
    </div>
  );
}

/** A task's formula, whole: a long one goes on to a second line instead of being cut off. */
function GivenFormula({ id, text }: { id: string; text: string }) {
  const field = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const element = field.current;
    if (!element) return;
    const fit = () => {
      element.style.height = 'auto';
      element.style.height = `${element.scrollHeight + element.offsetHeight - element.clientHeight}px`;
    };
    fit();
    // The width decides the lines: a turned phone, or the font arriving late.
    let width = element.clientWidth;
    const observer = new ResizeObserver(() => {
      if (element.clientWidth === width) return;
      width = element.clientWidth;
      fit();
    });
    observer.observe(element);
    void document.fonts.ready.then(fit);
    return () => observer.disconnect();
  }, [text]);
  return <textarea ref={field} id={id} className="formula-text" value={text} rows={1} readOnly />;
}
