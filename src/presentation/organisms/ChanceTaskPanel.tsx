import { ordersOf, reduced, type ChanceChoice, type ChanceTask } from '../../application/chanceTask';
import { useI18n } from '../../i18n/I18nProvider';
import { eventPhrase, whole } from '../text/chanceText';
import { GuessPanel } from './GuessPanel';

interface Props {
  task: ChanceTask;
  guess: number | null;
  chance: { m: number; n: number };
  /** Where the event's cubes stand: the reason when the event is not a sum. */
  why: string;
  onGuess: (option: number) => void;
  onNewTask: () => void;
}

/** A question about the outcomes, then why the answer is so. */
export function ChanceTaskPanel({ task, chance, why, ...rest }: Props) {
  const { m } = useI18n();
  const t = m.chance;
  const { question, thing, count, compared } = task;

  const say = (choice: ChanceChoice): string => {
    switch (choice.kind) {
      case 'number':
        return String(choice.value);
      case 'fraction':
        return choice.p === choice.q ? '1' : `${choice.p}/${choice.q}`;
      case 'equal':
        return t.task.equal;
    }
  };
  /** "Jemi 9: 3 · 6 + 2 · 3 + 1 = 25." */
  const counted = (sum: number): string => {
    const parts = ordersOf({ ...task, sum });
    const total = parts.reduce((all, { choices, orders }) => all + choices * orders, 0);
    const terms = parts.map(({ choices, orders }) => (orders === 1 || choices === 1 ? String(choices * orders) : `${choices} · ${orders}`)).join(' + ');
    return `${t.task.sum(String(sum))}: ${parts.length === 1 && parts[0]!.choices === 1 ? '' : `${terms} = `}${total}.`;
  };
  const reason = (): string => {
    if (thing === 'die' && task.kind === 'sum') {
      const rule = t.task.orders[count === '2' ? '2' : '3'];
      return [rule, ...(compared ?? [task.sum]).map(counted)].join('\n');
    }
    return why;
  };
  /** The options are in lowest terms: show that 6/36 is the 1/6 chosen. */
  const lowest = (): string => {
    const { p, q } = reduced(chance.m, chance.n);
    return (question === 'value' || question === 'atLeast') && q !== chance.n ? `\nP(A) = ${chance.m}/${chance.n} = ${p}/${q}.` : '';
  };

  const things = t.counts[thing][count];
  return (
    <GuessPanel
      {...rest}
      task={task}
      question={compared ? t.task.ask.likelier(...(compared.map(String) as [string, string])) : t.task.ask[question === 'count' ? 'count' : 'value']}
      how={t.task.how}
      options={task.options.map(say)}
      correct={task.correct}
      explanation={whole(reason() + lowest())}
    >
      <p className="given">{compared ? t.task.thrown(things) : `${t.task.thrown(things)} ${t.task.event(eventPhrase(t, task))}`}</p>
    </GuessPanel>
  );
}
