/**
 * The book's sequences [Gurbanmämmedow et al., Ýokary matematika I, 2010, § 2.1], with the limit
 * the book gives or that follows from its theorems; null where there is none.
 */
export const SEQUENCE_PRESETS = [
  // 1-nji mysal: the limit is 1; n₀ = 10 for ε = 0,1 and 100 for ε = 0,01.
  { name: 'book', formula: '1 + 1/n', limit: '1' },
  // The four sequences the section opens with, then 1-nji mysal's 1/n → 0.
  { name: 'harmonic', formula: '1/n', limit: '0' },
  // |xₙ| ≤ 1/n²: a bounded times an infinitely small one tends to 0 (§ 2.3).
  { name: 'alternating', formula: '(-1)^n / n^2', limit: '0' },
  // 2-nji mysal: the leading terms give the limit 5/6.
  { name: 'ratio', formula: '(5n^2 - 2n + 3)/(6n^2 + 7n - 9)', limit: '5/6' },
  // (8): increasing, below 3, its limit named e.
  { name: 'e', formula: '(1 + 1/n)^n', limit: 'e' },
  { name: 'cosine', formula: 'cos(n pi)', limit: null },
  { name: 'jumps', formula: '1 + (-1)^n', limit: null },
  // Bounded below, not above (§ 2.1, 2).
  { name: 'growing', formula: 'n^2', limit: null },
] as const;

export type SequencePresetName = (typeof SEQUENCE_PRESETS)[number]['name'];
export const SEQUENCE_PRESET_NAMES: readonly SequencePresetName[] = SEQUENCE_PRESETS.map(({ name }) => name);

const plain = (text: string) => text.replace(/\s+/g, '').toLowerCase();

/** The example a typed formula is, spaces and capitals aside; null for the student's own. */
export const sequencePresetOf = (text: string): SequencePresetName | null =>
  SEQUENCE_PRESETS.find(({ formula }) => plain(formula) === plain(text))?.name ?? null;

export const sequencePreset = (name: SequencePresetName) =>
  SEQUENCE_PRESETS.find((preset) => preset.name === name) ?? SEQUENCE_PRESETS[0];
