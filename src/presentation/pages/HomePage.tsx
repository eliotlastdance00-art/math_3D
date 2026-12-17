import { useRef } from 'react';
import { useI18n } from '../../i18n/I18nProvider';
import { LanguageSwitcher } from '../molecules/LanguageSwitcher';
import { SolidPicker } from '../molecules/SolidPicker';
import { CutPanel } from '../organisms/CutPanel';
import { CutStage } from '../organisms/CutStage';
import { useCutModel } from './useCutModel';

export function HomePage() {
  const { language, setLanguage, m } = useI18n();
  const { solid, points, view, gap, result, ...model } = useCutModel();
  const { kind } = solid.spec;
  const stage = useRef<HTMLDivElement>(null);

  const guess = (sides: number) => {
    // On a phone the question is below the drawing: bring the cut into sight.
    stage.current?.scrollIntoView({ block: 'nearest' });
    model.guess(sides);
  };

  return (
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
        <p className="tip">{m.tip}</p>
      </div>
      <main>
        <h1>{m.heading}</h1>
        <CutPanel
          kind={kind}
          result={result}
          onGuess={guess}
          onApart={model.setApart}
          onRetry={model.retry}
        />
      </main>
    </div>
  );
}
