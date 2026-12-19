import { useRef } from 'react';
import { SEQUENCE_PRESET_NAMES } from '../../application/sequencePresets';
import { useI18n } from '../../i18n/I18nProvider';
import { FormulaField } from '../molecules/FormulaField';
import { ModeSwitch } from '../molecules/ModeSwitch';
import { PresetPicker } from '../molecules/PresetPicker';
import { SiteHeader } from '../organisms/SiteHeader';
import { SequenceGraph } from '../scene/SequenceGraph';
import { useSize } from '../scene/useSize';
import { prettyFormula } from '../text/surfaceText';
import { usePinnedStage } from './usePinnedStage';
import { CHECKED, EPSILONS, useSequenceModel, type Epsilon } from './useSequenceModel';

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
  const band = model.a === null ? null : { a: model.a, epsilon: Number(model.epsilon) };
  const epsilonNames = Object.fromEntries(EPSILONS.map((e) => [e, `ε = ${exact(Number(e))}`])) as Record<Epsilon, string>;
  const checked = String(CHECKED);

  function readout(): string {
    if (!near) return '';
    if (!near.isSettled) return t.notSettled(checked);
    if (near.n0 === 0) return t.allInside;
    return t.settled(String(near.n0), String(near.outside.length));
  }

  return (
    <div className="home lab-page sequence-page">
      <div className="stage" ref={column}>
        <SiteHeader tool="yzygiderlik" />
        <div className="canvas" ref={canvas}>
          {size && (
            <SequenceGraph
              values={model.shown}
              band={band}
              n0={near?.isSettled ? near.n0 : null}
              size={size}
              label={t.graphLabel}
              show={exact}
            />
          )}
        </div>
      </div>
      <main>
        <h1>{t.heading}</h1>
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
        {model.bookLimit !== undefined && (
          <p className="soft">{model.bookLimit === null ? t.limitNone : t.limitNote(prettyFormula(model.bookLimit))}</p>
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
      </main>
    </div>
  );
}
