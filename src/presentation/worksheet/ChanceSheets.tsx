import type { Ref } from 'react';
import { eventOf, VALUES } from '../../application/chanceEvents';
import type { Setup } from '../../application/chanceTask';
import { happens, outcomes, probability } from '../../domain/probability';
import { useI18n } from '../../i18n/I18nProvider';
import { eventPhrase, fraction, reasonOf, side, thrownText, whole } from '../text/chanceText';
import { OutcomeTables } from './OutcomeTables';
import { SHEET } from './paper';
import { COLUMN, Sheet } from './Sheet';
import { Blank } from './TaskSheet';

interface Props {
  ref: Ref<SVGSVGElement>;
  setup: Setup;
  /** Two sums to compare; null for one event. */
  compared: readonly [number, number] | null;
}

function useSheet({ setup, compared }: Omit<Props, 'ref'>) {
  const { m } = useI18n();
  const t = m.chance;
  const { thing, count } = setup;
  const values = VALUES[thing];
  const names = values.map((value) => side(t, setup, value));
  const thrown = thrownText(t, setup);
  return {
    given: compared ? thrown : `${thrown} ${t.task.event(eventPhrase(t, setup))}`,
    tables: { box: { count: Number(count), values }, names },
    all: outcomes(values, Number(count)),
  };
}

/** The task: what is thrown, the event, and empty tables of all the outcomes to colour. */
export function ChanceTaskSheet({ ref, setup, compared }: Props) {
  const { m } = useI18n();
  const t = m.chance.sheet;
  const { given, tables } = useSheet({ setup, compared });
  const questions = compared
    ? [t.markBoth(String(compared[1]), String(compared[0])), t.findBoth, t.which]
    : [t.mark, t.find, t.throwIt];
  const about = [t.cell[setup.count], ...(setup.count === '3' ? [t.layers] : [])].join(' ');
  return (
    <Sheet ref={ref} title={m.sheet.task} sentences={[given, whole(about), ...questions.map((text, i) => `${i + 1}. ${text}`)]}>
      {() => (
        <>
          <Blank label={m.sheet.pupil} from={24} to={COLUMN - 26} />
          <Blank label={m.matrix.sheet.group} from={COLUMN} to={SHEET.width - 24} />
          <g transform="translate(8 140)">
            <OutcomeTables {...tables} />
          </g>
        </>
      )}
    </Sheet>
  );
}

/** The answer: the event's cells coloured, how they are counted, and the probability. */
export function ChanceAnswerSheet({ ref, setup, compared }: Props) {
  const { m, exact } = useI18n();
  const t = m.chance;
  const { given, tables, all } = useSheet({ setup, compared });
  const [low, high] = (compared ?? [null, setup.sum]).map((sum) =>
    sum === null ? null : eventOf(setup.thing, compared ? 'sum' : setup.kind, sum),
  );
  const [few, many] = [low, high].map((event) => (event ? probability(event, all) : null));
  const reason = reasonOf(t, setup, compared, all.filter((outcome) => happens(high!, outcome)), all.length);
  const answers =
    compared && few && many
      ? [
          `1. ${t.sheet.markedBoth(String(compared[1]), String(compared[0]))}`,
          ...reason,
          ...compared.map((sum, i) => `${i === 0 ? '2. ' : ''}${t.task.sum(String(sum))}: P = ${fraction([few, many][i]!.m, all.length, exact)}.`),
          `3. ${few.m === many.m ? t.sheet.equal : t.sheet.likelier(String(compared[many.m > few.m ? 1 : 0]))}`,
        ]
      : [`1. ${t.sheet.marked(String(many!.m), String(all.length))}`, ...reason, `2. P(A) = ${fraction(many!.m, all.length, exact)}.`, `3. ${t.sheet.thrown}`];
  return (
    <Sheet ref={ref} title={m.sheet.answer} sentences={[given, ...answers.map(whole)]}>
      {() => (
        <g transform="translate(8 140)">
          <OutcomeTables
            {...tables}
            markOf={(outcome) => (happens(high!, outcome) ? 'full' : low && happens(low, outcome) ? 'ring' : null)}
          />
        </g>
      )}
    </Sheet>
  );
}
