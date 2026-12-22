import type { Step } from '../../application/solution/step';
import { withDecimalMark } from '../../i18n/format';
import type { Language } from '../../i18n/language';
import type { Messages } from '../../i18n/messages';

/** A step of a worked solution as one line of words and working, as the page shows it. */
export const stepText = ({ name, math }: Step, m: Messages, language: Language): string =>
  [m.solution.steps[name], ...math.map((line) => withDecimalMark(line, language).replace(/ {2,}/g, ' '))].join(' ');
