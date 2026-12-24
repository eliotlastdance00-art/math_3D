import { useMemo, useRef } from 'react';
import { planeRange, type RoundKind, type SectionKind } from '../../domain/roundSolids';
import { isShownExactly } from '../../i18n/format';
import { useI18n } from '../../i18n/I18nProvider';
import { ToggleButton } from '../atoms/ToggleButton';
import { MODES, ModeSwitch } from '../molecules/ModeSwitch';
import { RoundShape } from '../molecules/RoundShape';
import { RoundSizeFields } from '../molecules/RoundSizeFields';
import { ShareTask } from '../molecules/ShareTask';
import { SliderField } from '../molecules/SliderField';
import { taskAddress } from '../navigation/taskLink';
import { RoundSideView } from '../organisms/RoundSideView';
import { RoundTaskPanel } from '../organisms/RoundTaskPanel';
import { TurningStage } from '../organisms/TurningStage';
import { RoundScene } from '../scene/RoundScene';
import { SiteHeader } from '../organisms/SiteHeader';
import { Theory } from '../organisms/Theory';
import { Worksheets } from '../organisms/Worksheets';
import { RoundAnswerSheet, RoundTaskSheet } from '../worksheet/RoundSheets';
import type { RoundSize } from './roundState';
import { usePinnedStage } from './usePinnedStage';
import { useRoundModel } from './useRoundModel';
import { ruleText, signed } from '../text/roundText';

const KINDS: readonly RoundKind[] = ['cylinder', 'cone', 'sphere'];
/** Sections whose edge on the side surface is one of the conics, so θ against γ explains them. */
const CURVES: readonly SectionKind[] = ['circle', 'ellipse', 'ellipsePart', 'parabola', 'hyperbola'];
const FLAT: readonly SectionKind[] = ['none', 'point', 'segment'];
/** The side view beside the true shape: a fixed box, scaled down by its figure. */
const SIDE_BOX = { width: 340, height: 260 };

/** Round solids cut by a plane: the side view on the left, the controls and the true shape on the right. */
export function RoundPage() {
  const { m, n } = useI18n();
  const t = m.round;
  const { state, solid, plane, section, gamma, view, isHidden, ...model } = useRoundModel();
  const isTask = model.mode === 'task';
  const canvas = useRef<HTMLDivElement>(null);
  const column = useRef<HTMLDivElement>(null);
  usePinnedStage(column);

  const span = useMemo((): [number, number] | null => {
    if (section.outline.length === 0) return null;
    const along = section.outline.map(({ s }) => s);
    return [Math.min(...along), Math.max(...along)];
  }, [section]);

  const sized = (value: number) => signed(n, value);
  const exactPi = section.piTimes !== null && isShownExactly(section.piTimes) ? `${n(section.piTimes)}π` : null;
  const area = FLAT.includes(section.kind) ? null : t.area(exactPi, n(section.area));

  const sizes: { name: RoundSize; label: string; value: number }[] =
    state.kind === 'sphere'
      ? [{ name: 'R', label: t.sizeNames.radius, value: state.R }]
      : [
          { name: 'r', label: t.sizeNames.radius, value: state.r },
          { name: 'h', label: t.sizeNames.height, value: state.h },
        ];

  function measures(): string | null {
    const { axes } = section;
    if (!axes) return null;
    if (section.kind === 'circle') return t.radius(sized(axes.across));
    return t.axes(sized(Math.max(axes.along, axes.across)), sized(Math.min(axes.along, axes.across)));
  }

  /** θ against γ, for a cut whose edge on the side is one of the conics. */
  const rule = (): string | null => (CURVES.includes(section.kind) ? ruleText(t, n, solid, plane) : null);

  function placeSlider() {
    if (solid.kind === 'sphere') {
      const d = state.at - solid.R;
      return (
        <SliderField
          label={t.centreDistance}
          value={d}
          min={-solid.R}
          max={solid.R}
          step={0.5}
          shown={t.length(n(d))}
          onChange={(value) => model.setAt(value + solid.R)}
        />
      );
    }
    const { min, max } = planeRange(solid, state.tilt);
    return (
      <SliderField
        label={state.tilt === 90 ? t.axisDistance : t.planeHeight}
        value={state.at}
        min={min}
        max={max}
        step={0.5}
        shown={t.length(n(state.at))}
        onChange={model.setAt}
      />
    );
  }

  const why = rule();
  const measureText = measures();
  return (
    <>
      <div className="home lab-page round-page">
        <div className="stage" ref={column}>
          <SiteHeader tool="aylanma" />
          <TurningStage ref={canvas} view={view} onView={model.turnTo} label={t.turnLabel}>
            {(size) => <RoundScene solid={solid} plane={plane} section={section} view={view} size={size} hidden={isHidden} />}
          </TurningStage>
        </div>
        <main>
          <h1>{t.heading}</h1>
          <ModeSwitch label={m.matrix.modeGroup} options={MODES} names={m.matrix.modes} value={model.mode} onChange={model.choose} />
          {isTask ? (
            <RoundTaskPanel task={model.task} guess={model.guess} onGuess={model.answer} onNewTask={model.newTask} />
          ) : (
            <>
              <p>{t.intro}</p>
              <div className="solids" role="group" aria-label={t.solidGroup}>
                {KINDS.map((kind) => (
                  <ToggleButton key={kind} pressed={kind === state.kind} onClick={() => model.chooseKind(kind)}>
                    {t.solids[kind]}
                  </ToggleButton>
                ))}
              </div>
              <RoundSizeFields key={state.kind} sizes={sizes} onChange={model.setSize} />
              {solid.kind !== 'sphere' && (
                <SliderField
                  label={t.tilt}
                  value={state.tilt}
                  min={0}
                  max={90}
                  step={1}
                  shown={gamma !== null && plane.tilt === gamma ? t.snapped(n(gamma)) : t.degrees(String(state.tilt))}
                  onChange={model.setTilt}
                />
              )}
              {placeSlider()}
            </>
          )}
          {!isHidden && (
            <div className="round-result" aria-live="polite">
              <p className="readout">{t.readout[section.kind]}</p>
              {measureText && <p>{measureText}</p>}
              {area && <p>{area}</p>}
              {/* In a task the explanation above has already said it. */}
              {why && !isTask && <p className="rule">{why}</p>}
            </div>
          )}
          <div className="round-views">
            <figure className="round-figure">
              <RoundSideView solid={solid} plane={plane} span={span} size={SIDE_BOX} label={t.sideLabel(t.solids[solid.kind])} hidden={isHidden} />
              <figcaption>{t.sideCaption}</figcaption>
            </figure>
            {area && !isHidden && (
              <figure className="round-figure">
                <RoundShape label={t.shapeLabel(t.kinds[section.kind], area)} outline={section.outline} />
                <figcaption>{t.shapeCaption}</figcaption>
              </figure>
            )}
          </div>
          {isTask && <ShareTask key={model.seed} address={taskAddress({ tool: 'aylanma', seed: model.seed })} />}
          <a className="sheet-link" href="#worksheet">
            {m.sheet.link}
          </a>
          <Theory tool="aylanma" />
        </main>
      </div>
      <Worksheets
        about={t.sheet.about}
        files={{ task: 'aylanma-yumus.png', answer: 'aylanma-jogap.png' }}
        task={(ref) => <RoundTaskSheet ref={ref} solid={solid} plane={plane} section={section} />}
        answer={(ref) => <RoundAnswerSheet ref={ref} solid={solid} plane={plane} section={section} />}
      />
    </>
  );
}
