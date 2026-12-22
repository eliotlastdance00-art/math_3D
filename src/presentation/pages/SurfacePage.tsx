import { useRef } from 'react';
import { SURFACE_PRESET_NAMES } from '../../application/surfacePresets';
import { useI18n } from '../../i18n/I18nProvider';
import { ShareTask } from '../molecules/ShareTask';
import { taskAddress } from '../navigation/taskLink';
import { FormulaField } from '../molecules/FormulaField';
import { MODES, ModeSwitch } from '../molecules/ModeSwitch';
import { SliderField } from '../molecules/SliderField';
import { CUTS } from '../scene/surfaceCuts';
import type { ScreenPoint } from '../scene/view';
import { PresetPicker } from '../molecules/PresetPicker';
import { SiteHeader } from '../organisms/SiteHeader';
import { SurfaceTaskPanel } from '../organisms/SurfaceTaskPanel';
import { TurningStage } from '../organisms/TurningStage';
import { SurfaceScene } from '../scene/SurfaceScene';
import { usePinnedStage } from './usePinnedStage';
import { useSurfaceModel } from './useSurfaceModel';
import { Theory } from '../organisms/Theory';
import { Worksheets } from '../organisms/Worksheets';
import { SurfaceAnswerSheet, SurfaceTaskSheet } from '../worksheet/SurfaceSheets';

/** Same layout as Kesik and Matrisa: the surface on the left, the formula on the right. */
export function SurfacePage() {
  const { m, n, exact } = useI18n();
  const t = m.surface;
  const model = useSurfaceModel();
  const stage = useRef<HTMLDivElement>(null);
  const column = useRef<HTMLDivElement>(null);
  usePinnedStage(column);

  function readout(): string {
    const { cut, place, picture } = model;
    if (cut === 'level') return picture.meets ? t.levelNote(n(place.c)) : t.levelNone(n(place.c));
    const point = picture.point;
    if (!point || !Number.isFinite(picture.slope)) return t.noSlope;
    const [axis, angle] = cut === 'alongX' ? ['x', 'α'] : ['y', 'β'];
    const value = Math.round(picture.slope * 1000) / 1000;
    const where = m.matrix.vector([n(point[0]), n(point[1]), exact(point[2])]);
    const trend = value > 0 ? t.trend.up(axis) : value < 0 ? t.trend.down(axis) : t.trend.flat(axis);
    return `${t.slope(axis, angle, where, Math.abs(picture.slope - value) < 1e-6 ? '=' : '≈', exact(value))} ${trend}`;
  }

  const sheet = { formula: model.formula, f: model.f, point: { x0: model.place.x0, y0: model.place.y0 } };
  return (
    <>
      <div className="home lab-page surface-page">
        <div className="stage" ref={column}>
          <SiteHeader tool="funksiya" />
          <TurningStage ref={stage} view={model.view} onView={model.turnTo} label={t.turnLabel}>
            {(size) => (
              <SurfaceScene
                grid={model.grid}
                frame={model.frame}
                view={model.view}
                size={size}
                lines={model.picture.lines}
                panes={model.picture.panes}
                cut={model.picture.plane}
              >
                {(place) => (
                  <>
                    {model.picture.tangent && <Tangent from={place(model.picture.tangent[0])} to={place(model.picture.tangent[1])} />}
                    {model.picture.point && <PointA at={place(model.picture.point)} />}
                  </>
                )}
              </SurfaceScene>
            )}
          </TurningStage>
          <p className="tip">{t.tip}</p>
        </div>
        <main>
          <h1>{t.heading}</h1>
          <ModeSwitch label={m.matrix.modeGroup} options={MODES} names={m.matrix.modes} value={model.mode} onChange={model.choose} />
          {model.mode === 'task' ? (
            <SurfaceTaskPanel
              task={model.task}
              guess={model.guess}
              explanation={readout()}
              onGuess={model.answer}
              onNewTask={model.newTask}
            />
          ) : (
            <>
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
              <ModeSwitch label={t.cutGroup} options={CUTS} names={t.cuts} value={model.cut} onChange={model.chooseCut} />
              <p>{t.cutAbout[model.cut]}</p>
              {model.cut === 'level' ? (
                <SliderField
                  label="C"
                  value={model.place.c}
                  min={Math.floor(model.frame.zFrom * 10) / 10}
                  max={Math.ceil(model.frame.zTo * 10) / 10}
                  step={0.1}
                  shown={n(model.place.c)}
                  onChange={model.moveLevel}
                />
              ) : (
                <>
                  <SliderField label="x₀" value={model.place.x0} min={-2} max={2} step={0.1} shown={n(model.place.x0)} onChange={(v) => model.movePoint('x0', v)} />
                  <SliderField label="y₀" value={model.place.y0} min={-2} max={2} step={0.1} shown={n(model.place.y0)} onChange={(v) => model.movePoint('y0', v)} />
                </>
              )}
              <p className="readout" aria-live="polite">
                {readout()}
              </p>
            </>
          )}
          {model.mode === 'task' && <ShareTask key={model.seed} address={taskAddress({ tool: 'funksiya', seed: model.seed })} />}
          <a className="sheet-link" href="#worksheet">
            {m.sheet.link}
          </a>
          <Theory tool="funksiya" />
        </main>
      </div>
      <Worksheets
        about={t.sheet.about}
        files={{ task: 'funksiya-yumus.png', answer: 'funksiya-jogap.png' }}
        task={(ref) => <SurfaceTaskSheet ref={ref} {...sheet} />}
        answer={(ref) => <SurfaceAnswerSheet ref={ref} {...sheet} />}
      />
    </>
  );
}

/** The point A on the surface, where the tangent touches it. */
function PointA({ at }: { at: ScreenPoint }) {
  return (
    <g className="point-a">
      <circle cx={at.x} cy={at.y} r={6} />
      <text x={at.x + 14} y={at.y - 12}>
        A
      </text>
    </g>
  );
}

function Tangent({ from, to }: { from: ScreenPoint; to: ScreenPoint }) {
  return <line className="tangent" x1={from.x} y1={from.y} x2={to.x} y2={to.y} />;
}
