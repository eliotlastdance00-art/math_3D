import { useRef } from 'react';
import { COUNTS, eventsFor, sumsFor, THINGS, VALUES } from '../../application/chanceEvents';
import type { Outcome } from '../../domain/probability';
import { useI18n } from '../../i18n/I18nProvider';
import { ModeSwitch } from '../molecules/ModeSwitch';
import { PresetPicker } from '../molecules/PresetPicker';
import { SliderField } from '../molecules/SliderField';
import { Experiment } from '../organisms/Experiment';
import { SiteHeader } from '../organisms/SiteHeader';
import { TurningStage } from '../organisms/TurningStage';
import { OutcomeScene } from '../scene/OutcomeScene';
import { useChanceModel } from './useChanceModel';
import { usePinnedStage } from './usePinnedStage';

/** An outcome such as (1; 2) and a sum such as 216 − 125 = 91 stay on one line. */
const whole = (text: string) => text.replaceAll('; ', ';\u00a0').replace(/ ([=−·]) /g, '\u00a0$1\u00a0');

/** Same layout as the other tools: all the outcomes on the left, the event on the right. */
export function ChancePage() {
  const { m, exact } = useI18n();
  const t = m.chance;
  const model = useChanceModel();
  const stage = useRef<HTMLDivElement>(null);
  const column = useRef<HTMLDivElement>(null);
  usePinnedStage(column);
  const { thing, count, kind, sum, chance } = model;
  const isCoin = thing === 'coin';

  /** "27/216 = 0,125": "=" only when the three decimals shown are exact. */
  function fraction(part: number, all: number): string {
    const value = (part / all) * 1000;
    return `${part}/${all} ${Math.abs(value - Math.round(value)) < 1e-9 ? '=' : '≈'} ${exact(part / all)}`;
  }
  const side = (value: number) => (isCoin ? t.coinSides[value === 1 ? 1 : 0] : String(value));
  const written = (outcome: Outcome) => (outcome.length === 1 ? side(outcome[0]!) : `(${outcome.map(side).join('; ')})`);

  function why(): string {
    if (!isCoin) return t.why.die[count][kind];
    if (kind === 'any') return t.why.coin.any(String(chance.n), String(chance.m));
    if (kind === 'same') return t.why.coin.same;
    const list = t.why.coin.sum(model.all.filter(model.isInside).map(written).join(', '));
    return chance.m > 1 ? `${list} ${t.why.coin.order}` : list;
  }

  const names = isCoin ? { ...t.events.die, ...t.events.coin } : count === '1' ? { ...t.events.die, ...t.oneDie } : t.events.die;
  return (
    <div className="home lab-page chance-page">
      <div className="stage" ref={column}>
        <SiteHeader tool="ahtimallyk" />
        <TurningStage ref={stage} view={model.view} onView={model.turnTo} label={m.surface.turnLabel}>
          {(size) => (
            <OutcomeScene
              box={model.box}
              names={VALUES[thing].map(side)}
              all={model.all}
              isInside={model.isInside}
              last={model.last}
              view={model.view}
              size={size}
            />
          )}
        </TurningStage>
        <p className="tip">{t.tip}</p>
      </div>
      <main>
        <h1>{t.heading}</h1>
        <p>{whole(t.intro[thing][count])}</p>
        <ModeSwitch label={t.thingGroup} options={THINGS} names={t.things} value={thing} onChange={model.chooseThing} />
        <ModeSwitch label={t.countGroup} options={COUNTS} names={t.counts[thing]} value={count} onChange={model.chooseCount} />
        <PresetPicker
          label={t.eventLabel}
          own=""
          options={eventsFor(thing, count)}
          names={names}
          value={kind}
          onPick={model.chooseEvent}
        />
        {kind === 'sum' && (
          <SliderField
            label={isCoin ? t.times : ['a', 'b', 'c'].slice(0, Number(count)).join(' + ')}
            {...sumsFor(thing, count)}
            step={1}
            value={sum}
            shown={String(sum)}
            onChange={model.chooseSum}
          />
        )}
        <div aria-live="polite">
          <p className="chance-value">P(A) = m/n = {fraction(chance.m, chance.n)}</p>
          <p>{whole(t.mn(String(chance.m), String(chance.n)))}</p>
        </div>
        <p>{whole(why())}</p>
        <Experiment
          path={model.path}
          probability={chance.m / chance.n}
          last={model.last && whole(written(model.last))}
          fraction={fraction}
          onThrow={model.throwTimes}
          onClear={model.clear}
        />
      </main>
    </div>
  );
}
