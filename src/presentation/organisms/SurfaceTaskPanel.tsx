import type { SurfaceChoice, SurfaceTask } from '../../application/surfaceTask';
import { surfaceSolution } from '../../application/solution/surfaceSolution';
import { useI18n } from '../../i18n/I18nProvider';
import { FormulaField } from '../molecules/FormulaField';
import { GuessPanel } from './GuessPanel';

interface Props {
  task: SurfaceTask;
  /** The option chosen, or null before the guess. */
  guess: number | null;
  /** Why the answer is so: the readout of the cut that is now drawn. */
  explanation: string;
  onGuess: (option: number) => void;
  onNewTask: () => void;
}

/** A question about z = f(x, y), then the cut that answers it. */
export function SurfaceTaskPanel({ task, ...rest }: Props) {
  const { m, n } = useI18n();
  const t = m.surface;
  const say = (choice: SurfaceChoice): string => {
    switch (choice.kind) {
      case 'shape':
        return t.shapes[choice.value];
      case 'sign':
        return t.signs[choice.value];
      case 'number':
        return n(choice.value);
    }
  };
  const point = m.matrix.vector([n(task.point.x0), n(task.point.y0)]);
  const question = task.question === 'level' ? t.ask.level : t.ask[task.question](point);
  return (
    <GuessPanel {...rest} tool="funksiya" given={`z = ${task.formula}`} task={task} question={question} how={t.how} options={task.options.map(say)} correct={task.correct} solution={surfaceSolution(task)}>
      <FormulaField label={t.formulaLabel} hint={t.formulaHint} value={task.formula} readOnly />
    </GuessPanel>
  );
}
