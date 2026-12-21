import { useMemo, useState } from 'react';
import { sequencePreset, sequencePresetOf, type SequencePresetName } from '../../application/sequencePresets';
import { fractionText, newSequenceTask, SEQUENCE_QUESTIONS, valueOf, type SequenceTask } from '../../application/sequenceTask';
import { parseFormula } from '../../domain/formula';
import { monotony, neighbourhood, range, terms } from '../../domain/sequence';
import type { Mode } from '../molecules/ModeSwitch';
import { shownCount } from '../scene/sequencePicture';

/** Terms checked: enough for n₀ of ε = 0,01 in the book's example (100), and quick. */
export const CHECKED = 1000;
/** The book's ε, 0,1 and 0,01 [§ 2.1, 1-nji mysal], and wider ones to start from. */
export const EPSILONS = ['1', '0.5', '0.1', '0.05', '0.01'] as const;
export type Epsilon = (typeof EPSILONS)[number];

const number = (text: string): number | null => {
  const parsed = parseFormula(text, []);
  if (!parsed.ok) return null;
  const value = parsed.f(0, 0);
  return Number.isFinite(value) ? value : null;
};

/** A different kind of question each time, so the four kinds come round. */
function nextTask(previous: SequenceTask | null): SequenceTask {
  const kinds = SEQUENCE_QUESTIONS.filter((question) => question !== previous?.question);
  return newSequenceTask(Math.random, kinds[Math.floor(Math.random() * kinds.length)]);
}

/** The task's ε as the switch names it: 0.1 is '0.1'. */
const epsilonOf = (task: SequenceTask): Epsilon => EPSILONS.find((e) => Number(e) === task.epsilon) ?? '0.1';

/**
 * Task mode (design §4): the formula is given and the graph waits for the guess; then the terms
 * are drawn with the limit's band and n₀. Free mode: any formula, any a and ε. The formula on
 * show is always one that can be read: the field keeps an unreadable draft to itself.
 */
export function useSequenceModel() {
  const start = sequencePreset('book');
  const [mode, setMode] = useState<Mode>('task');
  const [task, setTask] = useState(() => nextTask(null));
  const [guess, setGuess] = useState<number | null>(null);
  const [free, setFree] = useState<string>(start.formula);
  const [freeLimit, setLimit] = useState<string>(start.limit ?? '0');
  const [freeEpsilon, setEpsilon] = useState<Epsilon>('0.1');
  const isTask = mode === 'task';
  const formula = isTask ? task.formula : free;
  const limit = isTask ? (task.limit === null ? '' : fractionText(task.limit)) : freeLimit;
  const epsilon = isTask ? epsilonOf(task) : freeEpsilon;
  const values = useMemo(() => {
    const parsed = parseFormula(formula, ['n']);
    return parsed.ok ? terms(parsed.f, CHECKED) : [];
  }, [formula]);
  const a = isTask ? (task.limit === null ? null : valueOf(task.limit)) : number(limit);
  const eps = Number(epsilon);
  const near = useMemo(() => (a === null ? null : neighbourhood(values, a, eps)), [values, a, eps]);
  const shown = shownCount(near?.isSettled ? near.n0 : null);
  // Before the guess the graph would give the answer away: it waits, empty.
  const isHidden = isTask && guess === null;
  const preset = sequencePresetOf(formula);
  return {
    mode,
    task,
    guess,
    isHidden,
    choose: (next: Mode) => {
      if (next === mode) return;
      setMode(next);
      if (next === 'free') {
        // Free mode goes on from the task's sequence, so the student can play with it.
        setFree(task.formula);
        if (task.limit !== null) setLimit(fractionText(task.limit));
        setEpsilon(epsilonOf(task));
      } else {
        setTask(nextTask(task));
        setGuess(null);
      }
    },
    answer: setGuess,
    newTask: () => {
      setTask(nextTask(task));
      setGuess(null);
    },
    formula,
    limit,
    a,
    epsilon,
    values,
    shown: isHidden ? [] : values.slice(0, shown),
    near: isHidden ? null : near,
    preset,
    /** What the book says of the example's limit: a number's text, 'none', or nothing for one's own. */
    bookLimit: preset === null ? undefined : sequencePreset(preset).limit,
    monotony: useMemo(() => monotony(values), [values]),
    range: useMemo(() => range(values), [values]),
    type: setFree,
    typeLimit: setLimit,
    chooseEpsilon: setEpsilon,
    /** An example brings the book's limit with it; one without keeps the a being checked. */
    pick: (name: SequencePresetName) => {
      const chosen = sequencePreset(name);
      setFree(chosen.formula);
      if (chosen.limit !== null) setLimit(chosen.limit);
    },
  };
}
