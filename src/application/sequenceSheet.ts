import { neighbourhood } from '../domain/sequence';

/** Terms worked out by hand on the sheet. */
export const SHEET_TERMS = 5;

export interface SequenceSheet {
  first: number[];
  /** Asked about even where there is no limit: that gives nothing away. */
  epsilon: number;
  /** The limit's number and its neighbourhood; null where there is none. */
  band: { a: number; epsilon: number } | null;
  /** Null without a limit, or when the checked terms do not settle in the neighbourhood. */
  n0: number | null;
}

/** What the worksheet asks and answers about the checked terms of a sequence. */
export function sequenceSheet(values: readonly number[], a: number | null, epsilon: number): SequenceSheet {
  const near = a === null ? null : neighbourhood(values, a, epsilon);
  return {
    first: values.slice(0, SHEET_TERMS),
    epsilon,
    band: a === null ? null : { a, epsilon },
    n0: near?.isSettled ? near.n0 : null,
  };
}
