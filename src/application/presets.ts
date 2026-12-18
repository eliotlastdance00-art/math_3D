import type { Matrix3 } from '../domain/matrix';

/** Design §6: one example for each thing a matrix can do to the cube. */
export const PRESETS = [
  {
    name: 'identity',
    matrix: [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ],
  },
  {
    name: 'turn',
    matrix: [
      [0, -1, 0],
      [1, 0, 0],
      [0, 0, 1],
    ],
  },
  {
    name: 'stretch',
    matrix: [
      [2, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ],
  },
  {
    name: 'shear',
    matrix: [
      [1, 0, 1],
      [0, 1, 0],
      [0, 0, 1],
    ],
  },
  {
    name: 'mirror',
    matrix: [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, -1],
    ],
  },
  {
    name: 'projection',
    matrix: [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 0],
    ],
  },
] as const satisfies readonly { name: string; matrix: Matrix3 }[];

export type PresetName = (typeof PRESETS)[number]['name'];

/** Which example this matrix is, or null when the student typed their own. */
export function presetOf(m: Matrix3): PresetName | null {
  const same = (n: Matrix3) => n.every((row, i) => row.every((value, j) => value === m[i as 0 | 1 | 2][j as 0 | 1 | 2]));
  return PRESETS.find((preset) => same(preset.matrix))?.name ?? null;
}
