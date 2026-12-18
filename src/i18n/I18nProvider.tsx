import { createContext, use, useEffect, useMemo, useState, type ReactNode } from 'react';
import { formatExact, formatNumber, isShownExactly } from './format';
import { loadLanguage, saveLanguage, type Language } from './language';
import { messages, type Messages } from './messages';

interface I18n {
  language: Language;
  setLanguage: (language: Language) => void;
  m: Messages;
  n: (value: number) => string;
  /** Up to three decimals, for determinants. */
  exact: (value: number) => string;
  /** "=" only when the rounded number is exact. */
  area: (value: number) => string;
}

const I18nContext = createContext<I18n | null>(null);
const browserStorage = () => window.localStorage;

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setCurrent] = useState(() => loadLanguage(browserStorage));

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const value = useMemo<I18n>(
    () => ({
      language,
      setLanguage: (next) => {
        setCurrent(next);
        saveLanguage(browserStorage, next);
      },
      m: messages[language],
      n: (number) => formatNumber(number, language),
      exact: (number) => formatExact(number, language),
      area: (number) =>
        messages[language].area(isShownExactly(number) ? '=' : '≈', formatNumber(number, language)),
    }),
    [language],
  );

  return <I18nContext value={value}>{children}</I18nContext>;
}

export function useI18n(): I18n {
  const value = use(I18nContext);
  if (!value) throw new Error('useI18n needs an I18nProvider above it');
  return value;
}
