import type { Language } from './language';

const DECIMAL_MARK: Record<Language, string> = { tk: ',', ru: ',', en: '.' };

/** As printed in a book: the language's decimal mark, and the minus sign rather than a hyphen. */
const written = (value: number, language: Language): string =>
  String(value).replace('.', DECIMAL_MARK[language]).replace(/^-/, '−');

/** At most one decimal. `Intl` is avoided: Chromium has no Turkmen number data. */
export const formatNumber = (value: number, language: Language): string => written(Math.round(value * 10) / 10 + 0, language);

/** A line of working with decimal points, in the language's own mark. */
export const withDecimalMark = (text: string, language: Language): string => text.replace(/(\d)\.(?=\d)/g, `$1${DECIMAL_MARK[language]}`);

/** Does `formatNumber` lose nothing? The small amount allows for rounding in the calculation. */
export const isShownExactly = (value: number): boolean =>
  Math.abs(value * 10 - Math.round(value * 10)) < 1e-6;

/** Up to three decimals: exact for a determinant of entries in steps of 0.5 (multiples of 0.125). */
export function formatExact(value: number, language: Language): string {
  return written(Math.round(value * 1000) / 1000 + 0, language);
}
