import { useRef, useState } from 'react';
import type { Points } from '../../application/points';
import type { Solid } from '../../domain/solids';
import { useI18n } from '../../i18n/I18nProvider';
import type { View } from '../scene/view';
import { AnswerSheet } from '../worksheet/AnswerSheet';
import { savePicture } from '../worksheet/savePicture';
import { TaskSheet } from '../worksheet/TaskSheet';

interface Props {
  solid: Solid;
  points: Points;
  view: View;
}

/**
 * The task on the screen as a sheet of paper. Its answer takes the same place when
 * asked for, so the sheet in view is always the one that is printed or saved.
 */
export function Worksheets(props: Props) {
  const { m } = useI18n();
  const sheet = useRef<SVGSVGElement>(null);
  const [isAnswer, setAnswer] = useState(false);
  const [hasFailed, setFailed] = useState(false);

  const save = async () => {
    if (!sheet.current) return;
    setFailed(false);
    try {
      await savePicture(sheet.current, isAnswer ? 'kesik-jogap.png' : 'kesik-yumus.png');
    } catch {
      setFailed(true);
    }
  };

  const Shown = isAnswer ? AnswerSheet : TaskSheet;
  return (
    <section className="worksheets" id="worksheet">
      <div className="about">
        <h2>{m.sheet.heading}</h2>
        <p>{m.sheet.about}</p>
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
        <Shown ref={sheet} {...props} />
      </div>
    </section>
  );
}
