import { useEffect, useRef } from 'react';
import { checkGuess, type Choice, type MatrixTask } from '../../application/matrixTask';
import { matrixSolution } from '../../application/solution/matrixSolution';
import { at } from '../../domain/at';
import { determinant } from '../../domain/matrix';
import { useI18n } from '../../i18n/I18nProvider';
import { ChoiceButtons } from '../molecules/ChoiceButtons';
import { Solution } from '../molecules/Solution';
import { effectSentence } from '../text/effectSentence';
import { MatrixFields } from '../molecules/MatrixFields';
import { Tutor } from './Tutor';

const BASES = ['i', 'j', 'k'] as const;

interface Props {
  task: MatrixTask;
  /** The option chosen, or null before the guess. */
  guess: number | null;
  onGuess: (option: number) => void;
  onNewTask: () => void;
}

/** Predict, observe, explain: the question, then the verdict and why. */
export function MatrixTaskPanel({ task, guess, onGuess, onNewTask }: Props) {
  const { m, n, exact, language } = useI18n();
  const t = m.matrix;
  const heading = useRef<HTMLHeadingElement>(null);
  const isPressed = useRef(false);
  const isAnswered = guess !== null;

  // The pressed button is gone, so the keyboard continues from the new heading (as in Kesik).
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

  const say = (choice: Choice): string => {
    switch (choice.kind) {
      case 'number':
        return `×${n(choice.value)}`;
      case 'yes-no':
        return choice.value ? t.yes : t.no;
      case 'vector':
        return t.vector(choice.value.map(n));
    }
  };
  /** Inside a sentence "Hawa" is "hawa"; numbers and coordinates stay as they are. */
  const inSentence = (choice: Choice) => (choice.kind === 'yes-no' ? say(choice).toLocaleLowerCase(language) : say(choice));
  const basis = BASES[task.basis];
  const question = task.question === 'arrow' ? t.ask.arrow(basis) : t.ask[task.question];
  const answer = inSentence(at(task.options, task.correct));

  return (
    <section className="panel">
      <h2 ref={heading} tabIndex={-1} aria-live="polite">
        {!isAnswered ? question : checkGuess(task, guess) ? t.right(answer) : t.wrong(answer)}
      </h2>
      <MatrixFields matrix={task.matrix} readOnly />
      {!isAnswered ? (
        <>
          <p>{t.how}</p>
          <ChoiceButtons label={m.guessGroup} options={task.options.map(say)} onChoose={(i) => press(() => onGuess(i))} />
        </>
      ) : (
        <>
          {!checkGuess(task, guess) && (
            <p className="soft">{t.yourGuess(inSentence(at(task.options, guess)))}</p>
          )}
          <p>{explain()}</p>
          <Solution steps={matrixSolution(task)} />
          <div className="actions">
            <button type="button" className="main" onClick={() => press(onNewTask)}>
              {m.newTask}
            </button>
          </div>
        </>
      )}
      <Tutor
        tool="matrisa"
        task={`${question}\nA = [${task.matrix.map((row) => row.map(n).join(', ')).join('; ')}] (rows; the columns are where i, j, k go)\nChoices: ${task.options.map(say).join('; ')}`}
        answer={answer}
        steps={matrixSolution(task)}
        guess={guess === null ? null : inSentence(at(task.options, guess))}
      />
    </section>
  );

  function explain(): string {
    const det = determinant(task.matrix);
    const shown = exact(det);
    switch (task.question) {
      case 'volume':
        return effectSentence(t, exact, det);
      case 'flat':
        return det === 0 ? t.explain.volumeFlat : t.explain.notFlat(shown);
      case 'mirror':
        return det < 0 ? `det A = ${shown}. ${t.explain.mirrorNote}` : t.explain.notMirror(shown);
      case 'arrow':
        return t.explain.arrow(basis, task.basis + 1, answer);
    }
  }
}
