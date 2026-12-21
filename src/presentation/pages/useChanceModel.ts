import { useCallback, useMemo, useState } from 'react';
import { eventsFor, FIRST_SUM, type Dice, type EventKind } from '../../application/diceEvents';
import { happens, outcomes, probability, type DiceEvent, type Outcome } from '../../domain/probability';
import type { View } from '../scene/view';

const START_VIEW: View = { yaw: -0.6, pitch: 0.42 };

/** The dice, the event and how the picture is turned. */
export function useChanceModel() {
  const [view, turnTo] = useState(START_VIEW);
  const [dice, setDice] = useState<Dice>('3');
  const [kind, chooseEvent] = useState<EventKind>('sum');
  const [sum, chooseSum] = useState(FIRST_SUM['3']);
  const count = Number(dice);
  const event = useMemo<DiceEvent>(() => (kind === 'sum' ? { kind, sum } : { kind }), [kind, sum]);
  return {
    view,
    turnTo,
    dice,
    kind,
    sum,
    all: useMemo(() => outcomes(count), [count]),
    isInside: useCallback((outcome: Outcome) => happens(event, outcome), [event]),
    chance: useMemo(() => probability(event, count), [event, count]),
    chooseEvent,
    chooseSum,
    /** The event stays when it still makes sense; a sum starts again from the middle. */
    chooseDice: (next: Dice) => {
      setDice(next);
      chooseSum(FIRST_SUM[next]);
      if (!eventsFor(next).includes(kind)) chooseEvent('sum');
    },
  };
}
