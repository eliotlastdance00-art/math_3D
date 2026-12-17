export const LANGUAGES = ['tk', 'ru', 'en'] as const;
export type Language = (typeof LANGUAGES)[number];
export const DEFAULT_LANGUAGE: Language = 'tk';

const KEY = 'math3d.language';

const isLanguage = (value: unknown): value is Language =>
  LANGUAGES.some((language) => language === value);

/** Takes a getter because reading `window.localStorage` itself throws when cookies are blocked. */
export function loadLanguage(storage: () => Storage): Language {
  try {
    const saved = storage().getItem(KEY);
    return isLanguage(saved) ? saved : DEFAULT_LANGUAGE;
  } catch {
    return DEFAULT_LANGUAGE;
  }
}

export function saveLanguage(storage: () => Storage, language: Language): void {
  try {
    storage().setItem(KEY, language);
  } catch {
    // The choice lasts until the page is closed.
  }
}
