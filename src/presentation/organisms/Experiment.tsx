import { useRef } from 'react';
import { MOST_THROWS, THROWS } from '../../application/chanceEvents';
import type { Frequency } from '../../domain/probability';
import { useI18n } from '../../i18n/I18nProvider';
import { FrequencyGraph } from '../scene/FrequencyGraph';
import { useSize } from '../scene/useSize';

interface Props {
  path: readonly Frequency[];
  probability: number;
  /** The last outcome as written: (3; 1; 6). */
  last: string | null;
  /** A fraction with "=" or "≈" and its decimal. */
  fraction: (m: number, n: number) => string;
  onThrow: (times: number) => void;
  onClear: () => void;
}

/** Throwing for real: the relative frequency W(A) beside the probability P(A). */
export function Experiment({ path, probability, last, fraction, onThrow, onClear }: Props) {
  const { m, exact } = useI18n();
  const t = m.chance.experiment;
  const graph = useRef<HTMLDivElement>(null);
  const size = useSize(graph);
  const throws = useRef<HTMLDivElement>(null);
  const now = path.at(-1);
  const isFull = now?.n === MOST_THROWS;
  const clear = () => {
    onClear();
    // The pressed button is about to go: the keyboard continues from the first throw.
    throws.current?.querySelector('button')?.focus();
  };
  return (
    <section className="experiment">
      <h2>{t.heading}</h2>
      <p>{t.about}</p>
      <div className="throws" ref={throws} role="group" aria-label={t.group}>
        {THROWS.map((times) => (
          <button key={times} type="button" aria-disabled={isFull} onClick={() => !isFull && onThrow(times)}>
            {t.throws(String(times))}
          </button>
        ))}
        {now && (
          <button type="button" className="clear" onClick={clear}>
            {t.clear}
          </button>
        )}
      </div>
      <div aria-live="polite">
        {now && (
          <>
            <p className="chance-value">W(A) = {fraction(now.hits, now.n)}</p>
            <p>
              {t.result(String(now.n), String(now.hits))} {last && t.last(last)} {isFull && t.most(String(MOST_THROWS))}
            </p>
          </>
        )}
      </div>
      <div className="frequency" ref={graph}>
        {size && <FrequencyGraph path={path} probability={probability} size={size} label={t.graphLabel} show={exact} />}
      </div>
      <p className="soft">{t.note}</p>
    </section>
  );
}
