import type { Reason, SequenceChoice, SequenceTask } from '../../application/sequenceTask';
import { sequenceSolution } from '../../application/solution/sequenceSolution';
import { useI18n } from '../../i18n/I18nProvider';
import { FormulaField } from '../molecules/FormulaField';
import { prettyFormula } from '../text/surfaceText';
import { GuessPanel } from './GuessPanel';

interface Props {
  task: SequenceTask;
  /** How many terms are drawn before the guess. */
  given: number;
  guess: number | null;
  onGuess: (option: number) => void;
  onNewTask: () => void;
}

/** A question about xₙ, then the rest of the terms and why the answer is so. */
export function SequenceTaskPanel({ task, given, ...rest }: Props) {
  const { m, exact } = useI18n();
  const t = m.sequence;
  const say = (choice: SequenceChoice): string => {
    switch (choice.kind) {
      case 'verdict':
        return t.verdicts[choice.value];
      case 'direction':
        return t.monotonyWords[choice.value];
      case 'number':
        return prettyFormula(choice.value);
    }
  };
  const why = (reason: Reason): string => {
    const r = t.reasons;
    switch (reason.kind) {
      case 'leading':
        return r.leading(prettyFormula(reason.limit));
      case 'lowerDegree':
      case 'higherDegree':
      case 'signShrinks':
      case 'alternates':
        return r[reason.kind];
      case 'powerShrinks':
      case 'powerGrows':
        return r[reason.kind](prettyFormula(reason.q));
      case 'twoLimits':
        return r.twoLimits(prettyFormula(reason.even), prettyFormula(reason.odd));
      case 'tail':
        return r.tail(reason.tail, prettyFormula(reason.limit));
      case 'distance':
        return r.distance(String(reason.k), exact(reason.epsilon), String(reason.n0));
      case 'difference':
        return r[reason.direction === 'increasing' ? 'rises' : 'falls'](prettyFormula(reason.difference));
      case 'turns':
        return r.turns(prettyFormula(reason.difference), String(reason.until));
    }
  };
  const question =
    task.question === 'n0' ? t.ask.n0(prettyFormula(task.limit ?? ''), exact(task.epsilon ?? 0)) : t.ask[task.question];
  return (
    <GuessPanel
      {...rest}
      tool="yzygiderlik"
      given={`xₙ = ${task.formula}`}
      task={task}
      question={question}
      how={t.how(String(given))}
      options={task.options.map(say)}
      correct={task.correct}
      solution={sequenceSolution(task)}
      explanation={why(task.reason)}
    >
      <FormulaField label={t.formulaLabel} hint={t.formulaHint} value={task.formula} name="xₙ =" variables={['n']} readOnly />
    </GuessPanel>
  );
}
