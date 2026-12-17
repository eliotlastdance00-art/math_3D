import { useRef } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import { LanguageSwitcher } from '../molecules/LanguageSwitcher';
import { SolidPicker } from '../molecules/SolidPicker';
import { SizeFields } from '../molecules/SizeFields';
import { CutPanel } from '../organisms/CutPanel';
import { CutStage } from '../organisms/CutStage';
import { Worksheets } from '../organisms/Worksheets';
import { useCutModel } from './useCutModel';

export function HomePage() {
  const { language, setLanguage, m } = useI18n();
  const { solid, points, view, gap, result, ...model } = useCutModel();
  const { kind } = solid.spec;
  const stage = useRef<HTMLDivElement>(null);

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
          <header>
            <span className="brand">Kesik 3D</span>
            <LanguageSwitcher label={m.languageGroup} value={language} onChange={setLanguage} />
          </header>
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
          />
        </main>
      </div>
      <Worksheets solid={solid} points={points} view={view} />
    </>
  );
}
