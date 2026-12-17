import type { Language } from './language';
import { en } from './locales/en';
import { ru } from './locales/ru';
import { tk } from './locales/tk';

/** Every language must provide every text, or the type check fails. */
export interface Messages {
  pageTitle: string;
  heading: string;
  intro: string;
  sceneSoon: string;
  languageGroup: string;
}

export const messages: Record<Language, Messages> = { tk, ru, en };
