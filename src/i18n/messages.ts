import type { SurfacePresetName } from '../application/surfacePresets';
import type { SequencePresetName } from '../application/sequencePresets';
import type { Monotony } from '../domain/sequence';
import type { Trend, Verdict } from '../application/sequenceTask';
import type { Shape, Sign } from '../application/surfaceTask';
import type { PresetName } from '../application/presets';
import type { SizeMeaning } from '../application/sizes';
import type { SolidKind, SolidSpec } from '../domain/solids';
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
  /** Above the answers, so nobody takes them for a choice of the cut itself. */
  guessGroup: string;
  wrongGuess: (polygon: string) => string;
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
  newTask: string;
  tip: string;
  sizeGroup: string;
  sizeNames: Record<SizeMeaning, string>;
  sizeHint: string;
  unit: string;
  solidGroup: string;
  solids: Record<SolidKind, string>;
  turnLabel: string;
  pointLabel: (name: string) => string;
  /** For screen readers: which edge, and how far from its first vertex. */
  pointPlace: (from: string, to: string, distance: string) => string;
  languageGroup: string;
  /** Names the menu of tools for screen readers. */
  toolGroup: string;
  /** Menu names: the school term in the reader's language. The brand already says 3D. */
  tools: { kesik: string; matrisa: string; funksiya: string; yzygiderlik: string };
  matrix: {
    pageTitle: string;
    heading: string;
    /** What the columns mean: where i, j, k go. */
    intro: string;
    fieldsGroup: string;
    /** For screen readers, 1-based. */
    entryLabel: (row: number, column: number) => string;
    entryHint: string;
    slider: string;
    start: string;
    end: string;
    play: string;
    turnLabel: string;
    tip: string;
    modeGroup: string;
    modes: { task: string; free: string };
    ask: { volume: string; flat: string; mirror: string; arrow: (basis: string) => string };
    how: string;
    yes: string;
    no: string;
    /** Coordinates as the book writes them: (3; 5; −8). */
    vector: (values: readonly string[]) => string;
    right: (answer: string) => string;
    wrong: (answer: string) => string;
    yourGuess: (guess: string) => string;
    presets: { label: string; own: string; names: Record<PresetName, string> };
    explain: {
      volume: (det: string, factor: string) => string;
      volumeFlat: string;
      mirrorNote: string;
      notFlat: (det: string) => string;
      notMirror: (det: string) => string;
      /** `index` is 1, 2 or 3. */
      arrow: (basis: string, index: number, vector: string) => string;
    };
    /** The worksheet of the matrix. Numbered lines answer the numbered questions. */
    sheet: {
      about: string;
      group: string;
      given: string;
      /** Reads the drawn matrix out: each row as a vector. */
      rows: (rows: readonly string[]) => string;
      questions: readonly string[];
      det: (det: string) => string;
      volume: (factor: string) => string;
      volumeFlat: string;
      shape: { flat: string; mirror: string; kept: string };
      columns: string;
    };
  };
  surface: {
    pageTitle: string;
    heading: string;
    intro: string;
    /** Read out for the formula field; "z =" is shown beside it. */
    formulaLabel: string;
    formulaHint: string;
    turnLabel: string;
    tip: string;
    presets: { label: string; own: string; names: Record<SurfacePresetName, string> };
    cutGroup: string;
    cuts: { level: string; alongX: string; alongY: string };
    cutAbout: { level: string; alongX: string; alongY: string };
    levelNote: (c: string) => string;
    levelNone: (c: string) => string;
    /** `axis` is x or y; `angle` is α for x and β for y, as in the book. */
    slope: (axis: string, angle: string, point: string, value: string) => string;
    trend: { up: (axis: string) => string; down: (axis: string) => string; flat: (axis: string) => string };
    noSlope: string;
    /** Task mode: `point` is written as (x₀; y₀). */
    ask: { level: string; signX: (point: string) => string; signY: (point: string) => string; slopeX: (point: string) => string };
    how: string;
    shapes: Record<Shape, string>;
    signs: Record<Sign, string>;
    sheet: {
      about: string;
      given: (formula: string) => string;
      /** `list` is the levels joined, as "1; 2; 3". */
      levels: (list: string) => string;
      partials: (point: string) => string;
      plane: string;
      levelsDrawn: (list: string) => string;
      /** `is` is "=" or "≈". */
      partialsAre: (point: string, is: string, fx: string, fy: string) => string;
      planeIs: (through: string, solved: string) => string;
    };
  };
  sequence: {
    pageTitle: string;
    heading: string;
    intro: string;
    formulaLabel: string;
    formulaHint: string;
    limitLabel: string;
    limitHint: string;
    /** For the book's examples: the limit the book gives, or that there is none. */
    limitNote: (a: string) => string;
    limitNone: string;
    epsilonGroup: string;
    graphLabel: string;
    settled: (n0: string, count: string) => string;
    allInside: string;
    notSettled: (checked: string) => string;
    monotony: (checked: string, word: string) => string;
    monotonyWords: Record<Monotony, string>;
    bounds: (low: string, high: string) => string;
    presets: { label: string; own: string; names: Record<SequencePresetName, string> };
    /** Task mode (design §4). Numbers come written out, minus signs and decimal commas included. */
    task: {
      ask: { converges: string; limit: string; n0: (epsilon: string) => string; monotony: string };
      how: string;
      verdicts: Record<Verdict, string>;
      trends: Record<Trend, string>;
      /** Why the answer is so, shown with the graph after the guess. */
      reasons: {
        lower: string;
        equal: (lead: string) => string;
        higher: string;
        shrinking: (q: string) => string;
        growing: (q: string) => string;
        signOverN: string;
        jumps: string;
        /** `part` is the k/n written out, such as 3/n. */
        tail: (part: string, a: string) => string;
        step: (k: string) => string;
        n0: (k: string, epsilon: string, n0: string) => string;
      };
    };
    /** The worksheet: the sequence on screen, with its a and ε. Numbered lines answer the numbered questions. */
    sheet: {
      about: string;
      given: (formula: string) => string;
      termsAsk: string;
      n0Ask: (a: string, epsilon: string) => string;
      propertiesAsk: (number: number) => string;
      /** `list` is the terms written out, as "x₁ = 2; x₂ = 1,5". */
      termsAre: (list: string) => string;
      n0Is: (n0: string) => string;
      allInside: string;
      notSettled: (checked: string) => string;
      properties: (number: number, checked: string, word: string, low: string, high: string) => string;
    };
  };
  sheet: {
    link: string;
    heading: string;
    about: string;
    pupil: string;
    className: string;
    task: string;
    answer: string;
    given: (spec: SolidSpec) => string;
    /** `from` and `to` are the ends of the edge; the distance is from `from`. */
    pointOn: (point: string, from: string, to: string, distance: string) => string;
    build: string;
    find: string;
    result: (polygon: string) => string;
    showAnswer: string;
    showTask: string;
    print: string;
    save: string;
    printAnswer: string;
    saveAnswer: string;
    failed: string;
  };
}

export const messages: Record<Language, Messages> = { tk, ru, en };
