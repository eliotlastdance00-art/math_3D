import type { SolidKind } from '../domain/solids';
import type { Language } from './language';
import { en } from './locales/en';
import { ru } from './locales/ru';
import { tk } from './locales/tk';

/** Every language must provide every text, or the type check fails. */
export interface Messages {
  pageTitle: string;
  heading: string;
  ask: string;
  how: string;
  /** With 3, 4, 5 and 6 sides. */
  polygons: readonly [string, string, string, string];
  yes: (polygon: string) => string;
  no: (polygon: string) => string;
  /** After a point moved: the guess no longer applies. */
  now: (polygon: string) => string;
  /** Always true: a plane leaves at most one side on a face. Do not write "sides = faces cut". */
  why: (faces: number, sides: number) => string;
  shapeCaption: string;
  shapeLabel: (polygon: string, lengths: string) => string;
  area: (sign: '=' | '≈', value: string) => string;
  join: string;
  separate: string;
  retry: string;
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
