import { useEffect, useRef } from 'react';
import { checkSequenceGuess, type SequenceTask } from '../../application/sequenceTask';
import { at } from '../../domain/at';
import { useI18n } from '../../i18n/I18nProvider';
import { ChoiceButtons } from '../molecules/ChoiceButtons';
import { FormulaField } from '../molecules/FormulaField';
import { choiceShown } from '../text/sequenceText';

interface Props {
  task: SequenceTask;
  /** The option chosen, or null before the guess. */
  guess: number | null;
  /** Why the answer is so, then what the graph now shows. */
  explanation: readonly string[];
  onGuess: (option: number) => void;
  onNewTask: () => void;
}

/** Predict, observe, explain (as in the other tools): the question, then the graph and why. */
export function SequenceTaskPanel({ task, guess, explanation, onGuess, onNewTask }: Props) {
  const { m, exact } = useI18n();
  const t = m.sequence;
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

  const say = (index: number) => choiceShown(at(task.options, index), t.task, exact);
  const question = task.question === 'n0' ? t.task.ask.n0(exact(task.epsilon)) : t.task.ask[task.question];
  const answer = say(task.correct);
  const isRight = isAnswered && checkSequenceGuess(task, guess);

  return (
    <section className="panel">
      <h2 ref={heading} tabIndex={-1} aria-live="polite">
        {!isAnswered ? question : isRight ? m.matrix.right(answer) : m.matrix.wrong(answer)}
      </h2>
      <FormulaField label={t.formulaLabel} hint={t.formulaHint} value={task.formula} name="xₙ =" variables={['n']} readOnly />
      {!isAnswered ? (
        <>
          <p>{t.task.how}</p>
          <ChoiceButtons label={m.guessGroup} options={task.options.map((_, i) => say(i))} onChoose={(i) => press(() => onGuess(i))} />
        </>
      ) : (
        <>
          {!isRight && <p className="soft">{m.matrix.yourGuess(say(guess))}</p>}
          {explanation.map((sentence) => (
            <p key={sentence} className="readout">
              {sentence}
            </p>
          ))}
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
