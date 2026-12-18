import { useId, useState, type KeyboardEvent } from 'react';
import { ENTRY_LIMITS, parseEntry, withEntry } from '../../application/entries';
import type { Matrix3 } from '../../domain/matrix';
import { useI18n } from '../../i18n/I18nProvider';

type Index = 0 | 1 | 2;
const INDICES: readonly Index[] = [0, 1, 2];
const COLUMNS = ['i', 'j', 'k'] as const;

interface Props {
  matrix: Matrix3;
  /** Without it the numbers are shown, not typed: a task gives the matrix. */
  onChange?: (matrix: Matrix3) => void;
  readOnly?: boolean;
}

/**
 * The nine numbers in brackets, as in the book. The column letters say which arrow each
 * column draws. The cube changes as soon as a typed number is allowed.
 */
export function MatrixFields({ matrix, onChange, readOnly = false }: Props) {
  const { m, n } = useI18n();
  const hint = useId();
  const [draft, setDraft] = useState<{ row: Index; col: Index; text: string } | null>(null);
  const isWrong = draft !== null && parseEntry(draft.text) === null;

  const set = (row: Index, col: Index, value: number) => {
    if (value !== matrix[row][col]) onChange?.(withEntry(matrix, row, col, value));
  };
  const type = (row: Index, col: Index, text: string) => {
    setDraft({ row, col, text });
    const value = parseEntry(text);
    if (value !== null) set(row, col, value);
  };
  /** Up and down arrows step by 0.5, like a number field. */
  const step = (row: Index, col: Index, event: KeyboardEvent<HTMLInputElement>) => {
    const direction = { ArrowUp: 1, ArrowDown: -1 }[event.key];
    if (!direction) return;
    event.preventDefault();
    const { min, max, step: size } = ENTRY_LIMITS;
    const value = Math.min(max, Math.max(min, matrix[row][col] + direction * size));
    setDraft(null);
    set(row, col, value);
  };

  return (
    <div className="matrix-fields" role="group" aria-label={m.matrix.fieldsGroup}>
      <span className="matrix-name" aria-hidden="true">
        A =
      </span>
      <div>
        <div className="matrix-grid">
        {INDICES.map((row) =>
          INDICES.map((col) => {
            const isTyped = draft?.row === row && draft.col === col;
            return (
              <input
                key={`${row}${col}`}
                className={`entry column-${COLUMNS[col]}`}
                readOnly={readOnly}
                tabIndex={readOnly ? -1 : undefined}
                autoComplete="off"
                spellCheck={false}
                aria-label={m.matrix.entryLabel(row + 1, col + 1)}
                value={isTyped ? draft.text : n(matrix[row][col])}
                aria-invalid={isTyped && isWrong}
                aria-describedby={isTyped && isWrong ? hint : undefined}
                onFocus={(event) => event.target.select()}
                onChange={(event) => type(row, col, event.target.value)}
                onKeyDown={(event) => !readOnly && step(row, col, event)}
                onBlur={() => setDraft(null)}
              />
            );
          }),
        )}
        </div>
        <div className="column-names" aria-hidden="true">
          {COLUMNS.map((name) => (
            <span key={name} className={`column-${name}`}>
              {name}
            </span>
          ))}
        </div>
      </div>
      {isWrong && (
        <p id={hint} role="alert" className="entry-hint">
          {m.matrix.entryHint}
        </p>
      )}
    </div>
  );
}
