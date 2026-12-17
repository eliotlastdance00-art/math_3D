import { useEffect, useRef, useState, type RefObject } from 'react';
import { flushSync } from 'react-dom';
import type { Points } from '../../application/points';
import type { Solid } from '../../domain/solids';
import { useI18n } from '../../i18n/I18nProvider';
import type { View } from '../scene/view';
import { AnswerSheet } from '../worksheet/AnswerSheet';
import { savePicture } from '../worksheet/savePicture';
import { TaskSheet } from '../worksheet/TaskSheet';

type Kind = 'task' | 'answer';
const FILE_NAMES: Record<Kind, string> = { task: 'kesik-yumus.png', answer: 'kesik-jogap.png' };

interface Props {
  solid: Solid;
  points: Points;
  view: View;
}

/** The task on the screen as a sheet of paper, and its answer as another one. */
export function Worksheets(props: Props) {
  const { m } = useI18n();
  const task = useRef<SVGSVGElement>(null);
  const answer = useRef<SVGSVGElement>(null);
  const [isOpen, setOpen] = useState(false);
  const [hasFailed, setFailed] = useState(false);
  /** The browser's own print command prints the task. */
  const [printed, setPrinted] = useState<Kind>('task');

  useEffect(() => {
    const reset = () => setPrinted('task');
    window.addEventListener('afterprint', reset);
    return () => window.removeEventListener('afterprint', reset);
  }, []);

  const print = (kind: Kind) => {
    // The page must change before the browser takes its picture of it.
    flushSync(() => setPrinted(kind));
    window.print();
  };
  const save = async (kind: Kind, sheet: RefObject<SVGSVGElement | null>) => {
    if (!sheet.current) return;
    setFailed(false);
    try {
      await savePicture(sheet.current, FILE_NAMES[kind]);
    } catch {
      setFailed(true);
    }
  };
  const buttons = (kind: Kind, sheet: RefObject<SVGSVGElement | null>) => (
    <div className="actions">
      <button type="button" className="main" onClick={() => print(kind)}>
        {kind === 'task' ? m.sheet.print : m.sheet.printAnswer}
      </button>
      <button type="button" onClick={() => void save(kind, sheet)}>
        {kind === 'task' ? m.sheet.save : m.sheet.saveAnswer}
      </button>
    </div>
  );

  return (
    <section className="worksheets" id="worksheet" data-printed={printed}>
      <div className="about">
        <h2>{m.sheet.heading}</h2>
        <p>{m.sheet.about}</p>
        {buttons('task', task)}
        {hasFailed && <p role="alert">{m.sheet.failed}</p>}
      </div>
      <div className="paper" data-sheet="task">
        <TaskSheet ref={task} {...props} />
      </div>
      <details onToggle={(event) => setOpen(event.currentTarget.open)}>
        <summary>{m.sheet.showAnswer}</summary>
        {isOpen && (
          <>
            {buttons('answer', answer)}
            <div className="paper" data-sheet="answer">
              <AnswerSheet ref={answer} {...props} />
            </div>
          </>
        )}
      </details>
    </section>
  );
}
