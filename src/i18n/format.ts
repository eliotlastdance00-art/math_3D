import type { Language } from './language';

const DECIMAL_MARK: Record<Language, string> = { tk: ',', ru: ',', en: '.' };

/** At most one decimal. `Intl` is avoided: Chromium has no Turkmen number data. */
export function formatNumber(value: number, language: Language): string {
  const rounded = Math.round(value * 10) / 10;
  return String(rounded).replace('.', DECIMAL_MARK[language]);
}

/** Does `formatNumber` lose nothing? The small amount allows for rounding in the calculation. */
export const isShownExactly = (value: number): boolean =>
  Math.abs(value * 10 - Math.round(value * 10)) < 1e-6;

/** Up to three decimals: exact for a determinant of entries in steps of 0.5 (multiples of 0.125). */
export function formatExact(value: number, language: Language): string {
  const rounded = Math.round(value * 1000) / 1000 + 0;
  return String(rounded).replace('.', DECIMAL_MARK[language]);
}
