import { useEffect, useRef, type ReactNode } from 'react';
import { at } from '../../domain/at';
import { useI18n } from '../../i18n/I18nProvider';
import type { Step } from '../../application/solution/step';
import { Solution } from '../molecules/Solution';
import { ChoiceButtons } from '../molecules/ChoiceButtons';
import type { TutorRequest } from '../../../worker/src/request';
import { Tutor } from './Tutor';

interface Props {
  /** The tool the AI tutor is asked about; without one there is no tutor. */
  tool?: TutorRequest['tool'];
  /** The task on show: a new one brings the question back. */
  task: object;
  question: string;
  how: string;
  options: readonly string[];
  correct: number;
  /** The option chosen, or null before the guess. */
  guess: number | null;
  /** Why the answer is so. */
  explanation: string;
  /** How to work it out by hand. */
  solution: readonly Step[];
  onGuess: (option: number) => void;
  onNewTask: () => void;
  /** What is given: the formula, drawn as children and told as words to the tutor. */
  children: ReactNode;
  given: string;
}

/** Predict, observe, explain: the question and the choices, then the verdict and why. */
export function GuessPanel({ tool, task, question, how, options, correct, guess, explanation, solution, onGuess, onNewTask, children, given }: Props) {
  const { m } = useI18n();
  const heading = useRef<HTMLHeadingElement>(null);
  const isPressed = useRef(false);
  const isAnswered = guess !== null;
  const answer = at(options, correct);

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

  return (
    <section className="panel">
      <h2 ref={heading} tabIndex={-1} aria-live="polite">
        {!isAnswered ? question : guess === correct ? m.matrix.right(answer) : m.matrix.wrong(answer)}
      </h2>
      {children}
      {!isAnswered ? (
        <>
          <p>{how}</p>
          <ChoiceButtons label={m.guessGroup} options={options} onChoose={(i) => press(() => onGuess(i))} />
        </>
      ) : (
        <>
          {guess !== correct && <p className="soft">{m.matrix.yourGuess(at(options, guess))}</p>}
          <p>{explanation}</p>
          <Solution steps={solution} />
          <div className="actions">
            <button type="button" className="main" onClick={() => press(onNewTask)}>
              {m.newTask}
            </button>
          </div>
        </>
      )}
      {tool && <Tutor tool={tool} task={`${question}\n${given}\nChoices: ${options.join('; ')}`} answer={answer} steps={solution} guess={guess === null ? null : at(options, guess)} />}
    </section>
  );
}
