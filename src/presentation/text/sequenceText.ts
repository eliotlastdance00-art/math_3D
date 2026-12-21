import { type Fraction, type Reason, type SequenceChoice } from '../../application/sequenceTask';
import type { Messages } from '../../i18n/messages';

const MINUS = '−';
type Show = (value: number) => string;

/** "5/6", "−2/3", "1": as the book writes a fraction, with a true minus sign. */
export function fractionShown({ p, q }: Fraction, show: Show): string {
  const size = q === 1 ? show(Math.abs(p)) : `${Math.abs(p)}/${q}`;
  return p < 0 ? `${MINUS}${size}` : size;
}

/** A whole number with a true minus sign. */
const whole = (value: number, show: Show) => (value < 0 ? `${MINUS}${show(-value)}` : show(value));

export function choiceShown(choice: SequenceChoice, t: Messages['sequence']['task'], show: Show): string {
  switch (choice.kind) {
    case 'verdict':
      return t.verdicts[choice.value];
    case 'trend':
      return t.trends[choice.value];
    case 'fraction':
      return fractionShown(choice.value, show);
    case 'whole':
      return whole(choice.value, show);
  }
}

/** Why the answer is so, in the book's words. */
export function reasonShown(reason: Reason, t: Messages['sequence']['task']['reasons'], show: Show): string {
  switch (reason.kind) {
    case 'lower':
    case 'higher':
    case 'signOverN':
    case 'jumps':
      return t[reason.kind];
    case 'equal':
      return t.equal(fractionShown(reason.lead, show));
    case 'shrinking':
    case 'growing':
      return t[reason.kind](fractionShown(reason.q, show));
    case 'tail':
      return t.tail(`${reason.k < 0 ? MINUS : ''}${Math.abs(reason.k)}/n`, whole(reason.a, show));
    case 'step':
      return t.step(whole(reason.k, show));
    case 'n0':
      return t.n0(show(Math.abs(reason.k)), show(reason.epsilon), show(reason.n0));
  }
}
