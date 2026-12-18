import { useRef, useState, type ReactNode, type Ref } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import { savePicture } from '../worksheet/savePicture';

type DrawSheet = (ref: Ref<SVGSVGElement>) => ReactNode;

interface Props {
  /** What goes onto the sheet, in a sentence. */
  about: string;
  /** PNG file names. */
  files: { task: string; answer: string };
  task: DrawSheet;
  answer: DrawSheet;
}

/**
 * The task on the screen as a sheet of paper. Its answer takes the same place when
 * asked for, so the sheet in view is always the one that is printed or saved.
 */
export function Worksheets({ about, files, task, answer }: Props) {
  const { m } = useI18n();
  const sheet = useRef<SVGSVGElement>(null);
  const [isAnswer, setAnswer] = useState(false);
  const [hasFailed, setFailed] = useState(false);

  const save = async () => {
    if (!sheet.current) return;
    setFailed(false);
    try {
      await savePicture(sheet.current, isAnswer ? files.answer : files.task);
    } catch {
      setFailed(true);
    }
  };

  return (
    <section className="worksheets" id="worksheet">
      <div className="about">
        <h2>{m.sheet.heading}</h2>
        <p>{about}</p>
        <div className="actions">
          <button type="button" className="main" onClick={() => window.print()}>
            {isAnswer ? m.sheet.printAnswer : m.sheet.print}
          </button>
          <button type="button" onClick={() => void save()}>
            {isAnswer ? m.sheet.saveAnswer : m.sheet.save}
          </button>
        </div>
        <button type="button" className="turn" onClick={() => setAnswer(!isAnswer)}>
          {isAnswer ? m.sheet.showTask : m.sheet.showAnswer}
        </button>
        {hasFailed && <p role="alert">{m.sheet.failed}</p>}
      </div>
      <div className="paper" data-sheet={isAnswer ? 'answer' : 'task'}>
        {(isAnswer ? answer : task)(sheet)}
      </div>
    </section>
  );
}
