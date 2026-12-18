/**
 * One example for each shape of level curve the tasks ask about, and the examples of the book:
 * f = x² sin y [Aşyrow, II, § 7.3, 4-nji mysal].
 */
export const SURFACE_PRESETS = [
  { name: 'bowl', formula: 'x^2 + y^2' },
  { name: 'saddle', formula: 'x^2 - y^2' },
  { name: 'oval', formula: 'x^2 + 4y^2' },
  { name: 'plane', formula: 'x + y' },
  { name: 'hill', formula: 'e^(-x^2 - y^2)' },
  { name: 'cone', formula: 'sqrt(x^2 + y^2)' },
  { name: 'waves', formula: 'sin(x) + cos(y)' },
  { name: 'book', formula: 'x^2 sin y' },
] as const;

export type SurfacePresetName = (typeof SURFACE_PRESETS)[number]['name'];
export const SURFACE_PRESET_NAMES: readonly SurfacePresetName[] = SURFACE_PRESETS.map(({ name }) => name);

const plain = (text: string) => text.replace(/\s+/g, '').toLowerCase();

/** The example a typed formula is, spaces and capitals aside; null for the student's own. */
export const surfacePresetOf = (text: string): SurfacePresetName | null =>
  SURFACE_PRESETS.find(({ formula }) => plain(formula) === plain(text))?.name ?? null;

export const formulaOf = (name: SurfacePresetName): string =>
  SURFACE_PRESETS.find((preset) => preset.name === name)?.formula ?? 'x^2 + y^2';
