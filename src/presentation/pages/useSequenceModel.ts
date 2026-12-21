import { useMemo, useState } from 'react';
import { sequencePreset, sequencePresetOf, type SequencePresetName } from '../../application/sequencePresets';
import { newSequenceTask, SEQUENCE_QUESTIONS, type SequenceTask } from '../../application/sequenceTask';
import { parseFormula } from '../../domain/formula';
import { monotony, neighbourhood, range, terms } from '../../domain/sequence';
import type { Mode } from '../molecules/ModeSwitch';
import { FEWEST_SHOWN, shownCount } from '../scene/sequencePicture';

/** Terms checked: enough for n₀ of ε = 0,01 in the book's example (100), and quick. */
export const CHECKED = 1000;
/** The book's ε, 0,1 and 0,01 [§ 2.1, 1-nji mysal], and wider ones to start from. */
export const EPSILONS = ['1', '0.5', '0.1', '0.05', '0.01'] as const;
export type Epsilon = (typeof EPSILONS)[number];

/** Terms drawn before the guess: enough to guess from, too few to read the answer off. */
export const GIVEN = 5;
/** The neighbourhood that shows a task's limit, where the task names none. */
const TASK_EPSILON = 0.1;

/** A different kind of question each time, so the four kinds come round. */
function nextTask(previous: SequenceTask | null): SequenceTask {
  const kinds = SEQUENCE_QUESTIONS.filter((question) => question !== previous?.question);
  return newSequenceTask(Math.random, kinds[Math.floor(Math.random() * kinds.length)]);
}

const number = (text: string): number | null => {
  const parsed = parseFormula(text, []);
  if (!parsed.ok) return null;
  const value = parsed.f(0, 0);
  return Number.isFinite(value) ? value : null;
};

/**
 * Task mode (design §4): the first terms are drawn; after the guess the rest, with the limit's
 * neighbourhood. Free mode: any sequence, a and ε. The texts on show are always readable ones.
 */
export function useSequenceModel() {
  const start = sequencePreset('book');
  const [mode, setMode] = useState<Mode>('task');
  const [task, setTask] = useState(() => nextTask(null));
  const [guess, setGuess] = useState<number | null>(null);
  const [free, setFormula] = useState<string>(start.formula);
  const isTask = mode === 'task';
  const isHidden = isTask && guess === null;
  const formula = isTask ? task.formula : free;
  const [limit, setLimit] = useState<string>(start.limit ?? '0');
  const [epsilon, setEpsilon] = useState<Epsilon>('0.1');
  const values = useMemo(() => {
    const parsed = parseFormula(formula, ['n']);
    return parsed.ok ? terms(parsed.f, CHECKED) : [];
  }, [formula]);
  // A question about monotony is not about a limit, though the sequence may have one.
  const taskLimit = task.question === 'monotony' ? null : task.limit;
  // The limit asked for is not drawn before the guess; that of an n₀ task is given.
  const isLimitGiven = !isHidden || task.question === 'n0';
  const a = isTask ? (taskLimit !== null && isLimitGiven ? number(taskLimit) : null) : number(limit);
  const eps = isTask ? (task.epsilon ?? TASK_EPSILON) : Number(epsilon);
  const near = useMemo(() => (a === null ? null : neighbourhood(values, a, eps)), [values, a, eps]);
  const n0 = !isHidden && near?.isSettled ? near.n0 : null;
  const count = isHidden ? FEWEST_SHOWN : ((isTask ? task.shown : undefined) ?? shownCount(n0));
  const shown = values.slice(0, count).map((value, i) => (isHidden && i >= GIVEN ? NaN : value));
  const preset = sequencePresetOf(formula);
  return {
    mode,
    task,
    guess,
    answer: setGuess,
    newTask: () => {
      setTask(nextTask(task));
      setGuess(null);
    },
    choose: (next: Mode) => {
      if (next === mode) return;
      setMode(next);
      if (next === 'free') {
        // Free mode goes on from the task's sequence, so the student can play with it.
        setFormula(task.formula);
        if (task.limit !== null) setLimit(task.limit);
      } else {
        setTask(nextTask(task));
        setGuess(null);
      }
    },
    formula,
    limit,
    epsilon,
    shown,
    band: a === null ? null : { a, epsilon: eps },
    n0,
    near,
    preset,
    /** What the book says of the example's limit: a number's text, 'none', or nothing for one's own. */
    bookLimit: preset === null ? undefined : sequencePreset(preset).limit,
    monotony: useMemo(() => monotony(values), [values]),
    range: useMemo(() => range(values), [values]),
    type: setFormula,
    typeLimit: setLimit,
    chooseEpsilon: setEpsilon,
    /** An example brings the book's limit with it; one without keeps the a being checked. */
    pick: (name: SequencePresetName) => {
      const chosen = sequencePreset(name);
      setFormula(chosen.formula);
      if (chosen.limit !== null) setLimit(chosen.limit);
    },
  };
}
