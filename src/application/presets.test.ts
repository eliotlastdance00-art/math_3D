import { describe, expect, it } from 'vitest';
import { determinant, IDENTITY, rotationOf } from '../domain/matrix';
import { PRESETS, presetOf } from './presets';

describe('ready-made examples (design §6)', () => {
  it('have the determinants the book predicts', () => {
    const dets = Object.fromEntries(PRESETS.map(({ name, matrix }) => [name, determinant(matrix)]));
    expect(dets).toEqual({ identity: 1, turn: 1, stretch: 2, shear: 1, mirror: -1, projection: 0 });
  });

  it('turn by a quarter about z, which the animation knows as a rotation', () => {
    const turn = PRESETS.find((preset) => preset.name === 'turn');
    expect(rotationOf(turn?.matrix ?? IDENTITY)).toEqual({ axis: [0, 0, 1], angle: Math.PI / 2 });
  });

  it('are found again from their matrix, and a typed matrix is nobody’s', () => {
    for (const preset of PRESETS) expect(presetOf(preset.matrix)).toBe(preset.name);
    expect(
      presetOf([
        [2, 0, 0],
        [0, 1, 0],
        [0, 0, 1.5],
      ]),
    ).toBeNull();
  });
});
