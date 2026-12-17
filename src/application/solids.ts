import type { SolidKind, SolidSpec } from '../domain/solids';

export const KINDS: readonly SolidKind[] = ['cube', 'cuboid', 'prism', 'pyramid', 'tetrahedron'];

export const DEFAULT_SPECS: { readonly [K in SolidKind]: Extract<SolidSpec, { kind: K }> } = {
  cube: { kind: 'cube', a: 6 },
  cuboid: { kind: 'cuboid', a: 8, b: 5, c: 4 },
  prism: { kind: 'prism', a: 6, h: 6 },
  pyramid: { kind: 'pyramid', a: 6, h: 6 },
  tetrahedron: { kind: 'tetrahedron', a: 7 },
};
