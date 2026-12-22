import { useMemo, useRef } from 'react';
import { sideOptions } from '../../application/cutting';
import { sectionSolution } from '../../application/solution/sectionSolution';
import { at } from '../../domain/at';
import { cut } from '../../domain/section';
import { useI18n } from '../../i18n/I18nProvider';
import { taskAddress } from '../navigation/taskLink';
import { SolidPicker } from '../molecules/SolidPicker';
import { SizeFields } from '../molecules/SizeFields';
import { CutPanel } from '../organisms/CutPanel';
import { CutStage } from '../organisms/CutStage';
import { SiteHeader } from '../organisms/SiteHeader';
import { Theory } from '../organisms/Theory';
import { Tutor } from '../organisms/Tutor';
import { useGiven } from '../worksheet/useGiven';
import { Worksheets } from '../organisms/Worksheets';
import { AnswerSheet } from '../worksheet/AnswerSheet';
import { TaskSheet } from '../worksheet/TaskSheet';
import { useCutModel } from './useCutModel';

export function CutPage() {
  const { m } = useI18n();
  const { solid, points, view, gap, result, seed, ...model } = useCutModel();
  const { kind } = solid.spec;
  const stage = useRef<HTMLDivElement>(null);
  const given = useGiven(solid, points);
  const section = useMemo(() => {
    const made = cut(solid, points);
    return made.ok ? made.section : null;
  }, [solid, points]);
  const nameOf = (sides: number) => at(m.polygons, sides - 3);

  // On a phone the buttons are below the drawing: bring it into sight when it changes.
  const showStage = () => stage.current?.scrollIntoView({ block: 'nearest' });
  const guess = (sides: number) => {
    showStage();
    model.guess(sides);
  };
  const nextTask = () => {
    showStage();
    model.nextTask();
  };

  return (
    <>
      <div className="home">
        <div className="stage">
          <SiteHeader tool="kesik" />
          <SolidPicker label={m.solidGroup} names={m.solids} value={kind} onChange={model.start} />
          <CutStage
            ref={stage}
            solid={solid}
            points={points}
            pieces={result}
            gap={gap}
            view={view}
            onPoints={model.movePoints}
            onView={model.turnTo}
          />
          <SizeFields key={kind} spec={solid.spec} onChange={model.resize} />
          <p className="tip">{m.tip}</p>
        </div>
        <main>
          <h1>{m.heading}</h1>
          <CutPanel
            kind={kind}
            result={result}
            onGuess={guess}
            onApart={model.setApart}
            onNewTask={nextTask}
            taskAddress={seed === null ? null : taskAddress({ tool: 'kesik', spec: solid.spec, seed })}
            tutor={
              section && (
                <Tutor
                  tool="kesik"
                  task={[m.ask, ...given, `Choices: ${sideOptions(kind).map(nameOf).join('; ')}`].join('\n')}
                  answer={nameOf(section.sides.length)}
                  steps={sectionSolution(section)}
                  guess={result && !result.moved ? nameOf(result.guess) : null}
                />
              )
            }
          />
          <Theory tool="kesik" />
        </main>
      </div>
      <Worksheets
        about={m.sheet.about}
        files={{ task: 'kesik-yumus.png', answer: 'kesik-jogap.png' }}
        task={(ref) => <TaskSheet ref={ref} solid={solid} points={points} view={view} />}
        answer={(ref) => <AnswerSheet ref={ref} solid={solid} points={points} view={view} />}
      />
    </>
  );
}
