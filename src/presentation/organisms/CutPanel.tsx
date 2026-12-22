import { useEffect, useRef, useState, type ReactNode } from 'react';
import { MOST_SIDES, sideOptions, type Pieces } from '../../application/cutting';
import { CORNERS, sectionSolution } from '../../application/solution/sectionSolution';
import { at } from '../../domain/at';
import type { SolidKind } from '../../domain/solids';
import { useI18n } from '../../i18n/I18nProvider';
import { GuessOptions } from '../molecules/GuessOptions';
import { ShareTask } from '../molecules/ShareTask';
import { Solution } from '../molecules/Solution';
import { TrueShape } from '../molecules/TrueShape';
import { trueShape } from '../scene/trueShape';

export interface Outcome extends Pieces {
  /** The number of sides the person chose. */
  guess: number;
  /** A point or a size changed after the guess, so right or wrong no longer applies. */
  moved: boolean;
  apart: boolean;
}

interface Props {
  kind: SolidKind;
  result: Outcome | null;
  onGuess: (sides: number) => void;
  onApart: (apart: boolean) => void;
  onNewTask: () => void;
  /** The link to the task on show; null when the points are not a task's. */
  taskAddress: string | null;
  /** The tutor for this cut, from the page, which knows the solid and the points. */
  tutor: ReactNode;
}

/** The question before the cut, the answer after it. */
export function CutPanel({ kind, result, onGuess, onApart, onNewTask, taskAddress, tutor }: Props) {
  const { m } = useI18n();
  const heading = useRef<HTMLHeadingElement>(null);
  const isPressed = useRef(false);
  const isCut = result !== null;

  // The pressed button is gone, so the keyboard continues from the new heading.
  useEffect(() => {
    if (isPressed.current) heading.current?.focus({ preventScroll: true });
    isPressed.current = false;
  }, [isCut]);

  const press = (action: () => void) => {
    isPressed.current = true;
    action();
  };
  const nameOf = (sides: number) => at(m.polygons, sides - 3);

  return (
    <section className="panel">
      <h2 ref={heading} tabIndex={-1} aria-live="polite">
        {result ? verdict(result) : m.ask}
      </h2>
      {result ? (
        <>
          {isWrong(result) && <p className="soft">{m.wrongGuess(nameOf(result.guess))}</p>}
          <Answer kind={kind} result={result} name={nameOf(result.section.sides.length)} />
        </>
      ) : (
        <p>{m.how}</p>
      )}
      {result ? (
        <div className="actions">
          <button type="button" className="main" onClick={() => press(onNewTask)}>
            {m.newTask}
          </button>
          <button type="button" onClick={() => onApart(!result.apart)}>
            {result.apart ? m.join : m.separate}
          </button>
        </div>
      ) : (
        <GuessOptions
          label={m.guessGroup}
          options={sideOptions(kind).map((sides) => ({ sides, name: nameOf(sides) }))}
          onGuess={(sides) => press(() => onGuess(sides))}
        />
      )}
      {tutor}
      {taskAddress && <ShareTask key={taskAddress} address={taskAddress} />}
      <a href="#worksheet">{m.sheet.link}</a>
    </section>
  );

  function verdict(outcome: Outcome): string {
    const sides = outcome.section.sides.length;
    if (outcome.moved) return m.now(nameOf(sides));
    return isWrong(outcome) ? m.no(nameOf(sides)) : m.yes(nameOf(sides));
  }
}

const isWrong = ({ guess, moved, section }: Outcome) => !moved && guess !== section.sides.length;

function Answer({ kind, result, name }: { kind: SolidKind; result: Outcome; name: string }) {
  const { m, n, area } = useI18n();
  const { section, facing } = result;
  const [isSolved, setSolved] = useState(false);
  const lengths = section.sides.map(n);
  return (
    <>
      <p>{m.why(MOST_SIDES[kind], section.sides.length)}</p>
      <figure>
        <TrueShape
          label={m.shapeLabel(name, lengths.join('; '))}
          shape={trueShape(section, facing)}
          lengths={lengths}
          corners={isSolved ? CORNERS : undefined}
        />
        <figcaption>
          <span>{m.shapeCaption}</span>
          <strong>{area(section.area)}</strong>
        </figcaption>
      </figure>
      <Solution steps={sectionSolution(section)} onToggle={setSolved} />
    </>
  );
}
