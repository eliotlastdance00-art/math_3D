import { useMemo, useState } from 'react';
import { sequencePreset, sequencePresetOf, type SequencePresetName } from '../../application/sequencePresets';
import { parseFormula } from '../../domain/formula';
import { monotony, neighbourhood, range, terms } from '../../domain/sequence';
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

/** The sequence on show and the neighbourhood checked; both texts are always readable ones. */
export function useSequenceModel() {
  const start = sequencePreset('book');
  const [formula, setFormula] = useState<string>(start.formula);
  const [limit, setLimit] = useState<string>(start.limit ?? '0');
  const [epsilon, setEpsilon] = useState<Epsilon>('0.1');
  const values = useMemo(() => {
    const parsed = parseFormula(formula, ['n']);
    return parsed.ok ? terms(parsed.f, CHECKED) : [];
  }, [formula]);
  const a = number(limit);
  const eps = Number(epsilon);
  const near = useMemo(() => (a === null ? null : neighbourhood(values, a, eps)), [values, a, eps]);
  const shown = shownCount(near?.isSettled ? near.n0 : null);
  const preset = sequencePresetOf(formula);
  return {
    formula,
    limit,
    a,
    epsilon,
    values,
    shown: values.slice(0, shown),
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
