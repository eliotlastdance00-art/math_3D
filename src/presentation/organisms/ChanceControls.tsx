import { COUNTS, eventsFor, sumsFor, THINGS, type Count, type EventKind, type Thing } from '../../application/chanceEvents';
import type { Setup } from '../../application/chanceTask';
import { useI18n } from '../../i18n/I18nProvider';
import { ModeSwitch } from '../molecules/ModeSwitch';
import { PresetPicker } from '../molecules/PresetPicker';
import { SliderField } from '../molecules/SliderField';

interface Props {
  setup: Setup;
  onThing: (thing: Thing) => void;
  onCount: (count: Count) => void;
  onEvent: (kind: EventKind) => void;
  onSum: (sum: number) => void;
}

/** Free mode: what is thrown, how many, and the event. */
export function ChanceControls({ setup: { thing, count, kind, sum }, onThing, onCount, onEvent, onSum }: Props) {
  const t = useI18n().m.chance;
  const isCoin = thing === 'coin';
  const own = isCoin ? t.events.coin : count === '1' ? t.oneDie : {};
  return (
    <>
      <ModeSwitch label={t.thingGroup} options={THINGS} names={t.things} value={thing} onChange={onThing} />
      <ModeSwitch label={t.countGroup} options={COUNTS} names={t.counts[thing]} value={count} onChange={onCount} />
      <PresetPicker
        label={t.eventLabel}
        own=""
        options={eventsFor(thing, count)}
        names={{ ...t.events.die, ...own }}
        value={kind}
        onPick={onEvent}
      />
      {kind === 'sum' && (
        <SliderField
          label={isCoin ? t.times : ['a', 'b', 'c'].slice(0, Number(count)).join(' + ')}
          {...sumsFor(thing, count)}
          step={1}
          value={sum}
          shown={String(sum)}
          onChange={onSum}
        />
      )}
    </>
  );
}
