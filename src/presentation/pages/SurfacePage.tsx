import { useRef } from 'react';
import { SURFACE_PRESET_NAMES } from '../../application/surfacePresets';
import { useI18n } from '../../i18n/I18nProvider';
import { FormulaField } from '../molecules/FormulaField';
import { PresetPicker } from '../molecules/PresetPicker';
import { SiteHeader } from '../organisms/SiteHeader';
import { TurningStage } from '../organisms/TurningStage';
import { SurfaceScene } from '../scene/SurfaceScene';
import { usePinnedStage } from './usePinnedStage';
import { useSurfaceModel } from './useSurfaceModel';

/** Same layout as Kesik and Matrisa: the surface on the left, the formula on the right. */
export function SurfacePage() {
  const { m } = useI18n();
  const t = m.surface;
  const model = useSurfaceModel();
  const stage = useRef<HTMLDivElement>(null);
  const column = useRef<HTMLDivElement>(null);
  usePinnedStage(column);

  return (
    <div className="home lab-page surface-page">
      <div className="stage" ref={column}>
        <SiteHeader tool="funksiya" />
        <TurningStage ref={stage} view={model.view} onView={model.turnTo} label={t.turnLabel}>
          {(size) => <SurfaceScene grid={model.grid} frame={model.frame} view={model.view} size={size} />}
        </TurningStage>
        <p className="tip">{t.tip}</p>
      </div>
      <main>
        <h1>{t.heading}</h1>
        <p>{t.intro}</p>
        <PresetPicker
          label={t.presets.label}
          own={t.presets.own}
          options={SURFACE_PRESET_NAMES}
          names={t.presets.names}
          value={model.preset}
          onPick={model.pick}
        />
        <FormulaField label={t.formulaLabel} hint={t.formulaHint} value={model.formula} onChange={model.type} />
      </main>
    </div>
  );
}
