import { useRef } from 'react';
import { DICE, eventsFor, sumsFor } from '../../application/diceEvents';
import { useI18n } from '../../i18n/I18nProvider';
import { ModeSwitch } from '../molecules/ModeSwitch';
import { PresetPicker } from '../molecules/PresetPicker';
import { SliderField } from '../molecules/SliderField';
import { SiteHeader } from '../organisms/SiteHeader';
import { TurningStage } from '../organisms/TurningStage';
import { OutcomeScene } from '../scene/OutcomeScene';
import { useChanceModel } from './useChanceModel';
import { usePinnedStage } from './usePinnedStage';

/** An outcome such as (1; 2) stays on one line. */
const whole = (text: string) => text.replaceAll('; ', ';\u00a0');

/** Same layout as the other tools: all the outcomes on the left, the event on the right. */
export function ChancePage() {
  const { m, exact } = useI18n();
  const t = m.chance;
  const model = useChanceModel();
  const stage = useRef<HTMLDivElement>(null);
  const column = useRef<HTMLDivElement>(null);
  usePinnedStage(column);
  const { dice, kind, sum, chance } = model;
  const value = chance.m / chance.n;
  const is = Math.abs(value * 1000 - Math.round(value * 1000)) < 1e-9 ? '=' : '≈';

  return (
    <div className="home lab-page chance-page">
      <div className="stage" ref={column}>
        <SiteHeader tool="ahtimallyk" />
        <TurningStage ref={stage} view={model.view} onView={model.turnTo} label={m.surface.turnLabel}>
          {(size) => (
            <OutcomeScene dice={Number(dice)} all={model.all} isInside={model.isInside} view={model.view} size={size} />
          )}
        </TurningStage>
        <p className="tip">{t.tip}</p>
      </div>
      <main>
        <h1>{t.heading}</h1>
        <p>{whole(t.intro[dice])}</p>
        <ModeSwitch label={t.diceGroup} options={DICE} names={t.dice} value={dice} onChange={model.chooseDice} />
        <PresetPicker
          label={t.eventLabel}
          own=""
          options={eventsFor(dice)}
          names={dice === '1' ? { ...t.events, ...t.oneDie } : t.events}
          value={kind}
          onPick={model.chooseEvent}
        />
        {kind === 'sum' && (
          <SliderField
            label={dice === '1' ? 'a' : ['a', 'b', 'c'].slice(0, Number(dice)).join(' + ')}
            {...sumsFor(dice)}
            step={1}
            value={sum}
            shown={String(sum)}
            onChange={model.chooseSum}
          />
        )}
        <div aria-live="polite">
          <p className="chance-value">
            P(A) = m/n = {chance.m}/{chance.n} {is} {exact(value)}
          </p>
          <p>{t.counts(String(chance.m), String(chance.n))}</p>
        </div>
        <p>{whole(t.why[dice][kind])}</p>
      </main>
    </div>
  );
}
