import { useEffect, useRef } from 'react';
import { checkSurfaceGuess, type SurfaceChoice, type SurfaceTask } from '../../application/surfaceTask';
import { at } from '../../domain/at';
import { useI18n } from '../../i18n/I18nProvider';
import { ChoiceButtons } from '../molecules/ChoiceButtons';
import { FormulaField } from '../molecules/FormulaField';

interface Props {
  task: SurfaceTask;
  /** The option chosen, or null before the guess. */
  guess: number | null;
  /** Why the answer is so: the readout of the cut that is now drawn. */
  explanation: string;
  onGuess: (option: number) => void;
  onNewTask: () => void;
}

/** Predict, observe, explain (as in Kesik and Matrisa): the question, then the cut and why. */
export function SurfaceTaskPanel({ task, guess, explanation, onGuess, onNewTask }: Props) {
  const { m, n } = useI18n();
  const t = m.surface;
  const heading = useRef<HTMLHeadingElement>(null);
  const isPressed = useRef(false);
  const isAnswered = guess !== null;

  // The pressed button is gone, so the keyboard continues from the new heading.
  useEffect(() => {
    if (isPressed.current) {
      // On a phone the picture is pinned above: bring the verdict into sight below it.
      heading.current?.scrollIntoView({ block: 'nearest' });
      heading.current?.focus({ preventScroll: true });
    }
    isPressed.current = false;
  }, [isAnswered, task]);
  const press = (action: () => void) => {
    isPressed.current = true;
    action();
  };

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
  const answer = say(at(task.options, task.correct));

  return (
    <section className="panel">
      <h2 ref={heading} tabIndex={-1} aria-live="polite">
        {!isAnswered ? question : checkSurfaceGuess(task, guess) ? m.matrix.right(answer) : m.matrix.wrong(answer)}
      </h2>
      <FormulaField label={t.formulaLabel} hint={t.formulaHint} value={task.formula} readOnly />
      {!isAnswered ? (
        <>
          <p>{t.how}</p>
          <ChoiceButtons label={m.guessGroup} options={task.options.map(say)} onChoose={(i) => press(() => onGuess(i))} />
        </>
      ) : (
        <>
          {!checkSurfaceGuess(task, guess) && <p className="soft">{m.matrix.yourGuess(say(at(task.options, guess)))}</p>}
          <p>{explanation}</p>
          <div className="actions">
            <button type="button" className="main" onClick={() => press(onNewTask)}>
              {m.newTask}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
