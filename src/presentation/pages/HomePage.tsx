import { useMemo, useState } from 'react';
import { startPoints } from '../../application/points';
import { DEFAULT_SPECS } from '../../application/solids';
import { buildSolid, type SolidKind } from '../../domain/solids';
import { useI18n } from '../../i18n/I18nProvider';
import { LanguageSwitcher } from '../molecules/LanguageSwitcher';
import { SolidPicker } from '../molecules/SolidPicker';
import { CutStage } from '../organisms/CutStage';
import { startView } from '../scene/view';

const fresh = (kind: SolidKind) => {
  const solid = buildSolid(DEFAULT_SPECS[kind]);
  return { solid, points: startPoints(solid), view: startView(kind) };
};

export function HomePage() {
  const { language, setLanguage, m } = useI18n();
  // The solid, its points and its angle change together, so they are one piece of state.
  const [model, setModel] = useState(() => fresh('cube'));
  const { solid, points, view } = model;
  const handlers = useMemo(
    () => ({
      onPoints: (next: typeof points) => setModel((old) => ({ ...old, points: next })),
      onView: (next: typeof view) => setModel((old) => ({ ...old, view: next })),
    }),
    [],
  );

  return (
    <div className="home">
      <div className="stage">
        <header>
          <span className="brand">Kesik 3D</span>
          <LanguageSwitcher label={m.languageGroup} value={language} onChange={setLanguage} />
        </header>
        <SolidPicker
          label={m.solidGroup}
          names={m.solids}
          value={solid.spec.kind}
          onChange={(kind) => setModel(fresh(kind))}
        />
        <CutStage solid={solid} points={points} view={view} {...handlers} />
        <p className="tip">{m.tip}</p>
      </div>
      <main>
        <h1>{m.heading}</h1>
        <p>{m.intro}</p>
        <p className="soft">{m.cutSoon}</p>
      </main>
    </div>
  );
}
