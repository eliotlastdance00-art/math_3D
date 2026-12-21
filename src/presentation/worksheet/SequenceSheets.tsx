import type { Ref } from 'react';
import type { SequenceSheet } from '../../application/sequenceSheet';
import type { Monotony } from '../../domain/sequence';
import { useI18n } from '../../i18n/I18nProvider';
import { prettyFormula } from '../text/surfaceText';
import { SHEET } from './paper';
import { SequencePlot } from './SequencePlot';
import { COLUMN, Sheet } from './Sheet';
import { Blank } from './TaskSheet';

/** Terms checked for n₀ and monotony, as the page says. */
const CHECKED = '1000';
const SMALL = ['₁', '₂', '₃', '₄', '₅'];

interface Props extends SequenceSheet {
  ref: Ref<SVGSVGElement>;
  formula: string;
  /** The exact limit, null where there is none, undefined for one's own sequence. */
  known: string | null | undefined;
  /** a as typed. */
  limit: string;
  /** The terms on the answer's graph. */
  shown: readonly number[];
}

/** A formula stays on one line of the sheet. */
const whole = (text: string) => text.replaceAll(' ', '\u00a0');
const numbered = (sentences: readonly string[]) => sentences.map((sentence, i) => `${i + 1}. ${sentence}`);

/** The task: the sequence, an empty graph for its first terms, and the questions. */
export function SequenceTaskSheet({ ref, formula, first, known, limit, epsilon, n0 }: Props) {
  const { m, exact } = useI18n();
  const t = m.sequence.sheet;
  const questions = [t.terms(String(first.length))];
  if (known !== undefined) questions.push(t.limit, t.n0(exact(epsilon)));
  // Of one's own sequence only the number typed is asked about, and only where the answer was found.
  else if (n0 !== null) questions.push(t.n0Own(prettyFormula(limit), exact(epsilon)));
  questions.push(t.monotony);
  return (
    <Sheet ref={ref} title={m.sheet.task} sentences={[t.given(whole(prettyFormula(formula))), ...numbered(questions)]}>
      {() => (
        <>
          <Blank label={m.sheet.pupil} from={24} to={COLUMN - 26} />
          <Blank label={m.matrix.sheet.group} from={COLUMN} to={SHEET.width - 24} />
          <g transform="translate(8 130)">
            <SequencePlot values={first} isBlank band={null} n0={null} show={exact} />
          </g>
        </>
      )}
    </Sheet>
  );
}

/** The answer: the first terms, the limit with its neighbourhood, n₀ and monotony. */
export function SequenceAnswerSheet({ ref, formula, first, known, limit, epsilon, band, n0, shown, monotony }: Props & { monotony: Monotony }) {
  const { m, exact } = useI18n();
  const t = m.sequence.sheet;
  const terms = first.map((value, i) => {
    const name = `x${SMALL[i]}`;
    if (!Number.isFinite(value)) return `${name}: ${t.undefinedTerm}`;
    const isExact = Math.abs(value * 1000 - Math.round(value * 1000)) < 1e-6;
    return `${name} ${isExact ? '=' : '≈'} ${exact(value)}`;
  });
  const answers = [`${terms.join('; ')}.`];
  if (known !== undefined) answers.push(known === null ? t.limitNone : t.limitIs(prettyFormula(limit)));
  if (n0 !== null) answers.push(t.n0Is(String(n0), exact(epsilon)));
  else if (known === null) answers.push(t.n0None);
  else if (known !== undefined) answers.push(t.n0Far(CHECKED));
  answers.push(m.sequence.monotony(CHECKED, m.sequence.monotonyWords[monotony]));
  // Where the terms never settle in one's own neighbourhood, the task does not ask about it.
  const isBandAsked = known !== undefined || n0 !== null;
  return (
    <Sheet ref={ref} title={m.sheet.answer} sentences={[t.given(whole(prettyFormula(formula))), ...numbered(answers)]}>
      {() => (
        <g transform="translate(8 130)">
          <SequencePlot values={shown} band={isBandAsked ? band : null} n0={n0} show={exact} />
        </g>
      )}
    </Sheet>
  );
}
