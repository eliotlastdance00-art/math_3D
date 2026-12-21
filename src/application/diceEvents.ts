import { SIDES, type DiceEvent } from '../domain/probability';

/** More than three dice do not fit into space. */
export const DICE = ['1', '2', '3'] as const;
export type Dice = (typeof DICE)[number];

export type EventKind = DiceEvent['kind'];
const EVENTS: readonly EventKind[] = ['sum', 'six', 'same', 'even'];

/** With one die "at least one 6" is only its 6, and "all the same" always happens. */
export const eventsFor = (dice: Dice): readonly EventKind[] => (dice === '1' ? ['sum', 'even'] : EVENTS);

export const sumsFor = (dice: Dice) => ({ min: Number(dice), max: Number(dice) * SIDES });

/** The sum to start from: 10 for three dice, the plane near the middle of the cube. */
export const FIRST_SUM: Record<Dice, number> = { '1': 6, '2': 7, '3': 10 };
