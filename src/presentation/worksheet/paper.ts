import type { Solid } from '../../domain/solids';

/** The whole sheet, in its own units. Half of an A4 page: the rest is room for the solution. */
export const SHEET = { width: 800, height: 560 };
/** The square the solid is drawn in. */
export const SIZE = 390;
export const INK = '#111111';

/** Units per centimetre: leaves room for the letters whichever way the solid is turned. */
export const scaleOnPaper = (solid: Solid): number => (SIZE * 0.41) / solid.radius;
