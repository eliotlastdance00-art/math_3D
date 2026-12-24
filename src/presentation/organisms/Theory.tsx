import { Fragment } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import type { Tool } from '../navigation/tools';
import { BOOKS, CARDS } from '../text/theory';

/**
 * The definitions and theorems behind the tool, after the task: the student meets the idea in
 * the picture first, then its exact words, with the book and page they come from.
 */
export function Theory({ tool }: { tool: Tool }) {
  const { m } = useI18n();
  const t = m.theory;
  return (
    <section className="theory" aria-labelledby={`theory-${tool}`}>
      <h2 id={`theory-${tool}`}>{t.heading}</h2>
      {CARDS[tool].map(({ kind, book, where }, i) => {
        const card = t.cards[tool][i];
        if (!card) return null;
        return (
          <article key={i} className={`card ${kind}`}>
            <p className="kind">{t.kinds[kind]}</p>
            <h3>{card.term}</h3>
            <p>{card.text}</p>
            {card.formula && (
              <p className="formula-line">
                {/* Two spaces mark the only places a formula may break, as in a solution's working. */}
                {card.formula.split('  ').map((part, j) => (
                  <Fragment key={j}>
                    {j > 0 && ' '}
                    <span>{part}</span>
                  </Fragment>
                ))}
              </p>
            )}
            {book && (
              <p className="source">
                {t.source}:{' '}
                <a href={BOOKS[book].link} lang={BOOKS[book].lang} hrefLang={BOOKS[book].lang} target="_blank" rel="noreferrer">
                  {BOOKS[book].title}
                </a>
                {where && `, ${/^\d/.test(where) ? `${t.page} ${where}` : where}`}
              </p>
            )}
          </article>
        );
      })}
    </section>
  );
}
