import { reduced, type ChanceChoice, type ChanceTask } from '../../application/chanceTask';
import { chanceSolution } from '../../application/solution/chanceSolution';
import { useI18n } from '../../i18n/I18nProvider';
import { eventPhrase, thrownText, whole } from '../text/chanceText';
import { GuessPanel } from './GuessPanel';

interface Props {
  task: ChanceTask;
  guess: number | null;
  chance: { m: number; n: number };
  /** Why the answer is so, line by line. */
  reason: readonly string[];
  onGuess: (option: number) => void;
  onNewTask: () => void;
}

/** A question about the outcomes, then why the answer is so. */
export function ChanceTaskPanel({ task, chance, reason, ...rest }: Props) {
  const { m } = useI18n();
  const t = m.chance;
  const { question, compared } = task;

  const say = (choice: ChanceChoice): string => {
    switch (choice.kind) {
      case 'number':
        return String(choice.value);
      case 'fraction':
        return choice.p === choice.q ? '1' : `${choice.p}/${choice.q}`;
      case 'equal':
        return t.task.equal;
    }
  };
  /** The options are in lowest terms: show that 6/36 is the 1/6 chosen. */
  const lowest = (): string => {
    const { p, q } = reduced(chance.m, chance.n);
    return (question === 'value' || question === 'atLeast') && q !== chance.n ? `\nP(A) = ${chance.m}/${chance.n} = ${p}/${q}.` : '';
  };

  const thrown = thrownText(t, task);
  const given = compared ? thrown : `${thrown} ${t.task.event(eventPhrase(t, task))}`;
  return (
    <GuessPanel
      {...rest}
      tool="ahtimallyk"
      given={given}
      task={task}
      question={compared ? t.task.ask.likelier(...(compared.map(String) as [string, string])) : t.task.ask[question === 'count' ? 'count' : 'value']}
      how={t.task.how}
      options={task.options.map(say)}
      correct={task.correct}
      solution={chanceSolution(task)}
      explanation={whole(reason.join('\n') + lowest())}
    >
      <p className="given">{given}</p>
    </GuessPanel>
  );
}
