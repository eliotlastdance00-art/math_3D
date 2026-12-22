import { useRef } from 'react';
import { SEQUENCE_PRESET_NAMES } from '../../application/sequencePresets';
import { useI18n } from '../../i18n/I18nProvider';
import { ShareTask } from '../molecules/ShareTask';
import { taskAddress } from '../navigation/taskLink';
import { FormulaField } from '../molecules/FormulaField';
import { MODES, ModeSwitch } from '../molecules/ModeSwitch';
import { PresetPicker } from '../molecules/PresetPicker';
import { SiteHeader } from '../organisms/SiteHeader';
import { Theory } from '../organisms/Theory';
import { Worksheets } from '../organisms/Worksheets';
import { SequenceTaskPanel } from '../organisms/SequenceTaskPanel';
import { SequenceGraph } from '../scene/SequenceGraph';
import { useSize } from '../scene/useSize';
import { SequenceAnswerSheet, SequenceTaskSheet } from '../worksheet/SequenceSheets';
import { prettyFormula } from '../text/surfaceText';
import { usePinnedStage } from './usePinnedStage';
import { CHECKED, EPSILONS, GIVEN, useSequenceModel, type Epsilon } from './useSequenceModel';

/** Same layout as the other tools: the graph on the left, the sequence and ε on the right. */
export function SequencePage() {
  const { m, exact } = useI18n();
  const t = m.sequence;
  const model = useSequenceModel();
  const canvas = useRef<HTMLDivElement>(null);
  const column = useRef<HTMLDivElement>(null);
  const size = useSize(canvas);
  usePinnedStage(column);
  const { near } = model;
  const epsilonNames = Object.fromEntries(EPSILONS.map((e) => [e, `ε = ${exact(Number(e))}`])) as Record<Epsilon, string>;
  const checked = String(CHECKED);

  function readout(): string {
    if (!near) return '';
    if (!near.isSettled) return t.notSettled(checked);
    if (near.n0 === 0) return t.allInside;
    return t.settled(String(near.n0), String(near.outside.length));
  }

  return (
    <>
      <div className="home lab-page sequence-page">
        <div className="stage" ref={column}>
          <SiteHeader tool="yzygiderlik" />
          <div className="canvas" ref={canvas}>
            {size && (
              <SequenceGraph
                values={model.shown}
                band={model.band}
                n0={model.n0}
                size={size}
                label={t.graphLabel}
                show={exact}
              />
            )}
          </div>
        </div>
        <main>
          <h1>{t.heading}</h1>
          <ModeSwitch label={m.matrix.modeGroup} options={MODES} names={m.matrix.modes} value={model.mode} onChange={model.choose} />
          {model.mode === 'task' ? (
            <SequenceTaskPanel task={model.task} given={GIVEN} guess={model.guess} onGuess={model.answer} onNewTask={model.newTask} />
          ) : (
            <>
              <p>{t.intro}</p>
              <PresetPicker
                label={t.presets.label}
                own={t.presets.own}
                options={SEQUENCE_PRESET_NAMES}
                names={t.presets.names}
                value={model.preset}
                onPick={model.pick}
              />
              <FormulaField
                label={t.formulaLabel}
                hint={t.formulaHint}
                value={model.formula}
                onChange={model.type}
                name="xₙ ="
                variables={['n']}
              />
              {model.known !== undefined && (
                <p className="soft">{model.known === null ? t.limitNone : t.limitNote(prettyFormula(model.known))}</p>
              )}
              <FormulaField label={t.limitLabel} hint={t.limitHint} value={model.limit} onChange={model.typeLimit} name="a =" variables={[]} />
              <ModeSwitch label={t.epsilonGroup} options={EPSILONS} names={epsilonNames} value={model.epsilon} onChange={model.chooseEpsilon} />
              <p className="readout" aria-live="polite">
                {readout()}
              </p>
              <p>
                {t.monotony(checked, t.monotonyWords[model.monotony])}
                {model.range && ` ${t.bounds(exact(model.range.low), exact(model.range.high))}`}
              </p>
            </>
          )}
          {model.mode === 'task' && <ShareTask key={model.seed} address={taskAddress({ tool: 'yzygiderlik', seed: model.seed })} />}
          <a className="sheet-link" href="#worksheet">
            {m.sheet.link}
          </a>
          <Theory tool="yzygiderlik" />
        </main>
      </div>
      <Worksheets
        about={t.sheet.about}
        files={{ task: 'yzygiderlik-yumus.png', answer: 'yzygiderlik-jogap.png' }}
        task={(ref) => <SequenceTaskSheet ref={ref} {...model.sheet} />}
        answer={(ref) => <SequenceAnswerSheet ref={ref} {...model.sheet} monotony={model.monotony} />}
      />
    </>
  );
}
