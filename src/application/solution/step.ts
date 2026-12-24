/** What a step does; the words for it are in the messages. */
export type StepName =
  // Kesik
  | 'sides' | 'diagonals' | 'heron' | 'addAreas'
  // Matrisa
  | 'expand' | 'putNumbers' | 'brackets' | 'addUp' | 'volumeRule' | 'flatRule' | 'mirrorRule' | 'timesBasis' | 'column'
  // Funksiýa
  | 'termsX' | 'termsY' | 'putPoint' | 'signRule' | 'levelEquation' | 'circle' | 'ellipse' | 'hyperbola' | 'line'
  // Yzygiderlik
  | 'divideTop' | 'vanish' | 'topGrows' | 'bernoulli' | 'shrinks' | 'grows' | 'squeeze' | 'evenOdd' | 'twoLimits' | 'addTail'
  | 'distance' | 'solveInequality' | 'atEdge' | 'nextTerm' | 'subtract' | 'differenceSign' | 'whereSign' | 'firstTerms' | 'upAndDown'
  // Ähtimallyk
  | 'allOutcomes' | 'waysToSum' | 'opposite' | 'sameValue' | 'evenValues' | 'coinPlaces' | 'divide' | 'compare'
  // Aýlanma
  | 'roundGamma' | 'roundCompare' | 'roundRight' | 'roundRoot' | 'roundCircleArea' | 'roundAxes' | 'roundEllipseArea' | 'roundReach' | 'roundLevel' | 'roundUpright';

/** One step of a worked solution: what is done, and the working as it is written on the board. */
export interface Step {
  name: StepName;
  /** Lines of working; two spaces part what may go to a new line on a phone. Decimals have a point: the page puts in the language's own mark. */
  math: readonly string[];
}

export const step = (name: StepName, ...math: string[]): Step => ({ name, math });

const MINUS = '−';
/** With the printed minus sign. */
export const num = (value: number): string => String(value + 0).replace('-', MINUS);
/** The same inside a product or after a sign: a negative number in brackets. */
export const factor = (value: number): string => (value < 0 ? `(${num(value)})` : num(value));

/** Terms joined with their signs, zeros left out: [[2, 'x'], [−1, 'y'], [3, '']] is "2x − y + 3". */
export function sum(terms: readonly (readonly [number, string])[]): string {
  const text = terms
    .filter(([k]) => k !== 0)
    .map(([k, name], i) => {
      const size = Math.abs(k) === 1 && name && !/^[·/]/.test(name) ? '' : String(Math.abs(k));
      return `${k < 0 ? (i === 0 ? MINUS : ` ${MINUS} `) : i === 0 ? '' : ' + '}${size}${name}`;
    })
    .join('');
  return text || '0';
}

export const bracketed = (text: string): string => (text.includes(' ') ? `(${text})` : text);
