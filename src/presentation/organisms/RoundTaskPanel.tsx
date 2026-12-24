import type { RoundChoice, RoundTask } from '../../application/roundTask';
import { roundSolution } from '../../application/solution/roundSolution';
import { useI18n } from '../../i18n/I18nProvider';
import { givenText, ruleText } from '../text/roundText';
import { GuessPanel } from './GuessPanel';

interface Props {
  task: RoundTask;
  guess: number | null;
  onGuess: (option: number) => void;
  onNewTask: () => void;
}

/** A question about a round solid's cut, then why the answer is so and how to work it out. */
export function RoundTaskPanel({ task, ...rest }: Props) {
  const { m, n } = useI18n();
  const t = m.round;
  const { question, solid, plane, options, correct } = task;

  const say = (choice: RoundChoice): string => {
    switch (choice.kind) {
      case 'curve':
      case 'shape':
        return t.kinds[choice.value];
      case 'length':
        return t.length(n(choice.value));
      case 'area':
        return t.task.area(n(choice.value), choice.withPi);
    }
  };

  function why(): string {
    const answer = options[correct];
    if (question === 'coneCurve') return ruleText(t, n, solid, plane) ?? '';
    if (question === 'sphereRadius') return t.task.why.sphere;
    if (question === 'sectionArea') return solid.kind === 'sphere' ? t.task.why.sphereArea : t.task.why.ellipseArea;
    return answer?.kind === 'shape' ? t.task.why.shape[answer.value] : '';
  }

  const given = givenText(t, n, solid, plane);
  return (
    <GuessPanel
      {...rest}
      tool="aylanma"
      given={given}
      task={task}
      question={t.task.ask[question]}
      how={t.task.how}
      options={options.map(say)}
      correct={correct}
      solution={roundSolution(task)}
      explanation={why()}
    >
      <p className="given">{given}</p>
    </GuessPanel>
  );
}
