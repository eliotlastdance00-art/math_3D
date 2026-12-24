import type { StepName } from '../application/solution/step';
import type { SurfacePresetName } from '../application/surfacePresets';
import type { CoinEventKind, Count, EventKind, Thing } from '../application/chanceEvents';
import type { SequencePresetName } from '../application/sequencePresets';
import type { Verdict } from '../application/sequenceTask';
import type { Monotony } from '../domain/sequence';
import type { Shape, Sign } from '../application/surfaceTask';
import type { PresetName } from '../application/presets';
import type { SizeMeaning } from '../application/sizes';
import type { RoundSheetQuestion } from '../application/roundSheet';
import type { RoundQuestion, Shape as RoundShape } from '../application/roundTask';
import type { RoundKind, SectionKind } from '../domain/roundSolids';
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
  tools: { kesik: string; matrisa: string; funksiya: string; yzygiderlik: string; ahtimallyk: string; aylanma: string };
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
    /** Before the guess the slider is locked, so the hint does not send anyone to it. */
    tipTask: string;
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
      /** |det A| = 1. */
      volumeSame: (det: string) => string;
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
      volumeSame: string;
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
    slope: (axis: string, angle: string, point: string, is: string, value: string) => string;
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
    /** For the ready examples: the known limit, or that there is none. */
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
    /** Task mode: the first `given` terms are drawn before the guess. */
    ask: { converges: string; limit: string; n0: (a: string, epsilon: string) => string; monotony: string };
    how: (given: string) => string;
    verdicts: Record<Verdict, string>;
    /** Why the answer is so, one text for each kind of reason. */
    reasons: {
      leading: (limit: string) => string;
      lowerDegree: string;
      higherDegree: string;
      powerShrinks: (q: string) => string;
      powerGrows: (q: string) => string;
      signShrinks: string;
      twoLimits: (even: string, odd: string) => string;
      tail: (tail: string, limit: string) => string;
      distance: (k: string, epsilon: string, n0: string) => string;
      rises: (difference: string) => string;
      falls: (difference: string) => string;
      turns: (difference: string, until: string) => string;
      alternates: string;
    };
    sheet: {
      about: string;
      given: (formula: string) => string;
      terms: (count: string) => string;
      limit: string;
      n0: (epsilon: string) => string;
      /** One's own sequence: a is the number typed, not a known limit. */
      n0Own: (a: string, epsilon: string) => string;
      monotony: string;
      undefinedTerm: string;
      limitIs: (a: string) => string;
      limitNone: string;
      n0Is: (n0: string, epsilon: string) => string;
      n0None: string;
      n0Far: (checked: string) => string;
    };
    presets: { label: string; own: string; names: Record<SequencePresetName, string> };
  };
  chance: {
    pageTitle: string;
    heading: string;
    /** What a small cube is, for one, two and three dice or coins. */
    intro: Record<Thing, Record<Count, string>>;
    tip: string;
    thingGroup: string;
    things: Record<Thing, string>;
    countGroup: string;
    counts: Record<Thing, Record<Count, string>>;
    /** One letter for each side of the coin: the other side, then the one that is counted. */
    coinSides: readonly [string, string];
    eventLabel: string;
    events: { die: Record<EventKind, string>; coin: Record<CoinEventKind, string> };
    /** With one die there is no sum and no "all". */
    oneDie: { sum: string; even: string };
    /** Beside the slider: how many coins show the counted side. */
    times: string;
    mn: (m: string, n: string) => string;
    /** Where the event's cubes stand, and so how to count them. */
    why: {
      die: Record<Count, Record<EventKind, string>>;
      /** `list` is the outcomes of the event. */
      coin: { sum: (list: string) => string; order: string; any: (n: string, m: string) => string; same: string };
    };
    task: {
      /** `things` is "3 kubjagaz"; a single one has a sentence of its own. */
      thrown: (things: string) => string;
      oneThrown: Record<Thing, string>;
      event: (event: string) => string;
      /** The sum, or how many coins show the counted side, inside a sentence. */
      sumIs: Record<Thing, (sum: number) => string>;
      /** What one die shows. */
      numberIs: (value: number) => string;
      ask: { likelier: (a: string, b: string) => string; count: string; value: string };
      how: string;
      equal: string;
      /** In how many orders two or three numbers come up. */
      orders: { '2': string; '3': string };
      sum: (sum: string) => string;
      shownGroup: string;
      /** Under the picture before the guess. */
      tip: string;
    };
    sheet: {
      about: string;
      /** What a cell of the table is, for one, two and three things. */
      cell: Record<Count, string>;
      /** Three things: the cube cut into tables. */
      layers: string;
      mark: string;
      find: string;
      throwIt: string;
      /** Two sums: the first is coloured, the second ringed. */
      markBoth: (coloured: string, ringed: string) => string;
      findBoth: string;
      which: string;
      marked: (m: string, n: string) => string;
      markedBoth: (coloured: string, ringed: string) => string;
      /** Every group's own throws come out differently. */
      thrown: string;
      likelier: (sum: string) => string;
      equal: string;
    };
    experiment: {
      heading: string;
      about: string;
      group: string;
      throws: (times: string) => string;
      clear: string;
      result: (thrown: string, hits: string) => string;
      last: (outcome: string) => string;
      /** What the frequency does, and that it is not bound to. */
      note: string;
      most: (most: string) => string;
      graphLabel: string;
    };
  };
  /** The worked solution shown after the guess. */
  solution: {
    title: string;
    steps: Record<StepName, string>;
  };
  /** The AI tutor under each task. */
  tutor: {
    title: string;
    /** Says that an AI answers, not a person, and that it can be wrong. */
    disclosure: string;
    label: string;
    send: string;
    /** A first question to ask with one tap, before the guess and after it. */
    startBefore: string;
    startAfter: string;
    thinking: string;
    /** limit: the day's free allocation is used up until 00:00 UTC. */
    problems: { failed: string; offline: string; limit: string };
    you: string;
    ai: string;
  };
  /** Round solids cut by a plane. */
  round: {
    pageTitle: string;
    heading: string;
    intro: string;
    solidGroup: string;
    solids: Record<RoundKind, string>;
    sizeGroup: string;
    sizeNames: { radius: string; height: string };
    tilt: string;
    planeHeight: string;
    axisDistance: string;
    centreDistance: string;
    degrees: (value: string) => string;
    /** The tilt slider when it stands for γ itself. */
    snapped: (value: string) => string;
    length: (value: string) => string;
    /** Short names, for the picture's label. */
    kinds: Record<SectionKind, string>;
    /** What the section is, as a sentence. */
    readout: Record<SectionKind, string>;
    /** `a` and `b` carry their sign: "≈ 3,1" or "= 4". */
    axes: (a: string, b: string) => string;
    radius: (r: string) => string;
    /** `exact` is a multiple of π such as "18π", when there is one. */
    area: (exact: string | null, value: string) => string;
    /** Why the cone's curve is what it is: θ against γ. `gamma` carries its sign: "= 45" or "≈ 63,4". */
    rule: { level: string; less: (theta: string, gamma: string) => string; equal: (gamma: string) => string; more: (theta: string, gamma: string) => string };
    sideLabel: (solid: string) => string;
    sideCaption: string;
    /** Names the layer that turns the 3D picture. */
    turnLabel: string;
    shapeCaption: string;
    shapeLabel: (kind: string, area: string) => string;
    /** Task mode. The curves and shapes are named by `kinds`, lengths by `length`, the cone's reason by `rule`. */
    task: {
      solid: { cone: (r: string, h: string) => string; cylinder: (r: string, h: string) => string; sphere: (R: string) => string };
      plane: {
        level: (at: string) => string;
        tilted: (theta: string, at: string) => string;
        /** An upright plane, by its distance from the axis. */
        upright: (distance: string) => string;
        /** A sphere's plane, by its distance from the centre. */
        centre: (distance: string) => string;
      };
      ask: Record<RoundQuestion, string>;
      how: string;
      /** value·π cm², or value cm² when withPi is false. */
      area: (value: string, withPi: boolean) => string;
      why: { sphere: string; sphereArea: string; ellipseArea: string; shape: Record<RoundShape, string> };
    };
    /** The worksheet of the cut on show. The answers reuse readout, radius, axes, area and rule. */
    sheet: {
      about: string;
      ask: Record<RoundSheetQuestion, string>;
      /** `gamma` carries its sign; `compare` is θ against γ, such as "θ = 30° < γ". */
      gammaIs: (gamma: string, compare: string) => string;
    };
  };
  /** A link to the task on show, for a teacher to send. */
  share: {
    copy: string;
    copied: string;
    failed: string;
    /** Names the field with the link, when it has to be copied by hand. */
    label: string;
  };
  /** The start page: what the site is and what each tool is for. */
  home: {
    heading: string;
    intro: string;
    about: Record<keyof Messages['tools'], string>;
    /** Marks the tool the visitor had open last time. */
    last: string;
    /** Under the cube with a hexagonal cut. */
    heroCaption: string;
    /** The link under the picture, to the tool where it can be tried. */
    tryIt: (tool: string) => string;
  };
  /** Definitions and theorems, as the books give them, below each tool. */
  theory: {
    heading: string;
    kinds: Record<'definition' | 'theorem' | 'axiom' | 'consequence', string>;
    /** Before a page number. */
    page: string;
    source: string;
    /** Each tool's cards in the order of CARDS. */
    cards: Record<keyof Messages['tools'], readonly { term: string; text: string; formula: string }[]>;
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
