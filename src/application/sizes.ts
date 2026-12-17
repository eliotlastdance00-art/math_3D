import { at } from '../domain/at';
import type { Solid, SolidKind, SolidSpec } from '../domain/solids';
import { length, mean, sub, type Vec3 } from '../domain/vector';

export type SizeName = 'a' | 'b' | 'c' | 'h';
export type SizeMeaning = 'edge' | 'baseSide' | 'height' | 'length' | 'width';

interface Size {
  name: SizeName;
  meaning: SizeMeaning;
}

/** What can be typed in for each solid. */
export const SIZES: Record<SolidKind, readonly Size[]> = {
  cube: [{ name: 'a', meaning: 'edge' }],
  cuboid: [
    { name: 'a', meaning: 'length' },
    { name: 'b', meaning: 'width' },
    { name: 'c', meaning: 'height' },
  ],
  prism: [
    { name: 'a', meaning: 'baseSide' },
    { name: 'h', meaning: 'height' },
  ],
  pyramid: [
    { name: 'a', meaning: 'baseSide' },
    { name: 'h', meaning: 'height' },
  ],
  tetrahedron: [{ name: 'a', meaning: 'edge' }],
};

/** Whole centimetres. */
export const SIZE_LIMITS = { min: 2, max: 20 };

/** The size a person typed, or `null` when it is not allowed. */
export function parseSize(text: string): number | null {
  if (!/^\d{1,2}$/.test(text.trim())) return null;
  const value = Number(text);
  return value >= SIZE_LIMITS.min && value <= SIZE_LIMITS.max ? value : null;
}

export const sizeOf = (spec: SolidSpec, name: SizeName): number =>
  (spec as Partial<Record<SizeName, number>>)[name] ?? 0;

export const withSize = (spec: SolidSpec, name: SizeName, value: number): SolidSpec => ({
  ...spec,
  [name]: value,
});

export interface Measure {
  name: SizeName;
  value: number;
  /** Every place on the solid with this size. */
  segments: readonly (readonly [Vec3, Vec3])[];
  /** Inside the solid, like the height of a pyramid, and not one of its edges. */
  isInside: boolean;
}

/** Which size an edge has, by its direction. `null`: not one of the sizes. */
const NAME_OF_EDGE: Record<SolidKind, (direction: Vec3) => SizeName | null> = {
  cube: () => 'a',
  cuboid: ([x, y]) => (Math.abs(y) > 0 ? 'c' : Math.abs(x) > 0 ? 'a' : 'b'),
  prism: ([, y]) => (Math.abs(y) > 0 ? 'h' : 'a'),
  pyramid: ([, y]) => (Math.abs(y) > 0 ? null : 'a'),
  tetrahedron: () => 'a',
};

/** Where each size can be shown on the solid. */
export function measures(solid: Solid): Measure[] {
  const { spec, vertices, edges } = solid;
  return SIZES[spec.kind].map(({ name }) => {
    const value = sizeOf(spec, name);
    if (spec.kind === 'pyramid' && name === 'h') {
      const apex = at(vertices, 4);
      return { name, value, segments: [[apex, mean(vertices.slice(0, 4))]], isInside: true };
    }
    const segments = edges
      .map(({ a, b }) => [at(vertices, a), at(vertices, b)] as const)
      .filter(([a, b]) => NAME_OF_EDGE[spec.kind](sub(b, a)) === name);
    return { name, value, segments, isInside: false };
  });
}

export const lengthOf = ([a, b]: readonly [Vec3, Vec3]): number => length(sub(b, a));
