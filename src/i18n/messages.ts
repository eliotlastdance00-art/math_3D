import type { SolidKind } from '../domain/solids';
import type { Language } from './language';
import { en } from './locales/en';
import { ru } from './locales/ru';
import { tk } from './locales/tk';

/** Every language must provide every text, or the type check fails. */
export interface Messages {
  pageTitle: string;
  heading: string;
  intro: string;
  cutSoon: string;
  tip: string;
  sceneLoading: string;
  noScene: string;
  solidGroup: string;
  solids: Record<SolidKind, string>;
  turnLabel: string;
  pointLabel: (name: string) => string;
  /** For screen readers: which edge, and how far from its first vertex. */
  pointPlace: (from: string, to: string, distance: string) => string;
  languageGroup: string;
}

export const messages: Record<Language, Messages> = { tk, ru, en };
