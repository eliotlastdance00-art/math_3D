import { column, determinant, IDENTITY, type Matrix3 } from '../domain/matrix';
import { scale, type Vec3 } from '../domain/vector';

/** Design §6: how much the volume changes, flat or not, mirrored or not, where i, j or k goes. */
export const QUESTIONS = ['volume', 'flat', 'mirror', 'arrow'] as const;
export type Question = (typeof QUESTIONS)[number];
type Index = 0 | 1 | 2;

export type Choice =
  | { kind: 'number'; value: number }
  | { kind: 'yes-no'; value: boolean }
  | { kind: 'vector'; value: Vec3 };

export interface MatrixTask {
  question: Question;
  matrix: Matrix3;
  /** For 'arrow': which of i, j, k is asked about. */
  basis: Index;
  options: readonly Choice[];
  /** Index of the right option. */
  correct: number;
}

/** Design §5: whole numbers from −3 to 3 for the tasks. */
const LIMIT = 3;
/** A volume more than 12 times larger leaves the first cube a speck in the picture. */
const LARGEST_DET = 12;
const TRIES = 5000;

type Random = () => number;
type Wanted = (det: number, m: Matrix3) => boolean;

const pick = <T>(random: Random, items: readonly T[]): T => items[Math.floor(random() * items.length)] as T;
const entry = (random: Random) => Math.floor(random() * (2 * LIMIT + 1)) - LIMIT;
const isIdentity = (m: Matrix3) => m.every((row, i) => row.every((value, j) => value === IDENTITY[i as Index][j as Index]));

function randomMatrix(random: Random, wanted: Wanted): Matrix3 {
  for (let i = 0; i < TRIES; i++) {
    const m: Matrix3 = [
      [entry(random), entry(random), entry(random)],
      [entry(random), entry(random), entry(random)],
      [entry(random), entry(random), entry(random)],
    ];
    const det = determinant(m);
    if (!isIdentity(m) && Math.abs(det) <= LARGEST_DET && wanted(det, m)) return m;
  }
  throw new Error('no matrix found: the conditions are too strict');
}

/** Design §5: det 0, 1, −1 and the rest equally often. */
const DET_KINDS: readonly Wanted[] = [
  (det) => det === 0,
  (det) => det === 1,
  (det) => det === -1,
  (det) => Math.abs(det) > 1,
];

const yesNo = (answer: boolean) => ({
  options: [
    { kind: 'yes-no', value: true },
    { kind: 'yes-no', value: false },
  ] as const,
  correct: answer ? 0 : 1,
});

const sameVector = (a: Vec3, b: Vec3) => a.every((value, i) => value === b[i]);

/** The right number first among the usual slips, then from small to large. */
function volumeOptions(m: Matrix3): { options: Choice[]; correct: number } {
  const right = Math.abs(determinant(m));
  const diagonal = Math.abs(m[0][0] * m[1][1] * m[2][2]);
  const trace = Math.abs(m[0][0] + m[1][1] + m[2][2]);
  const slips = [diagonal, trace, right + 1, right * 2, right - 1, right + 2, right + 3];
  const others = [...new Set(slips.filter((value) => value >= 0 && value !== right))].slice(0, 3);
  const values = [right, ...others].sort((a, b) => a - b);
  return { options: values.map((value) => ({ kind: 'number', value })), correct: values.indexOf(right) };
}

/** The column is right; the row is the slip this question is for. */
function arrowOptions(random: Random, m: Matrix3, basis: Index): { options: Choice[]; correct: number } {
  const right = column(m, basis);
  const slips = [m[basis], scale(right, -1), column(m, ((basis + 1) % 3) as Index), column(m, ((basis + 2) % 3) as Index)];
  const others: Vec3[] = [];
  for (const slip of slips.map((v): Vec3 => [v[0] + 0, v[1] + 0, v[2] + 0])) {
    if (!sameVector(slip, right) && !others.some((v) => sameVector(v, slip))) others.push(slip);
  }
  const vectors = [right, ...others.slice(0, 3)];
  // Shuffle, so the right one is not always first.
  for (let i = vectors.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [vectors[i], vectors[j]] = [vectors[j] as Vec3, vectors[i] as Vec3];
  }
  return {
    options: vectors.map((value) => ({ kind: 'vector', value })),
    correct: vectors.findIndex((v) => sameVector(v, right)),
  };
}

export function newMatrixTask(random: Random = Math.random, question: Question = pick(random, QUESTIONS)): MatrixTask {
  switch (question) {
    case 'volume': {
      const matrix = randomMatrix(random, pick(random, DET_KINDS));
      return { question, matrix, basis: 0, ...volumeOptions(matrix) };
    }
    case 'flat': {
      const answer = random() < 0.5;
      const matrix = randomMatrix(random, (det) => (det === 0) === answer);
      return { question, matrix, basis: 0, ...yesNo(answer) };
    }
    case 'mirror': {
      const answer = random() < 0.5;
      const matrix = randomMatrix(random, (det) => det !== 0 && det < 0 === answer);
      return { question, matrix, basis: 0, ...yesNo(answer) };
    }
    case 'arrow': {
      const basis = pick(random, [0, 1, 2] as const);
      // Row and column must differ, or the slip could not be told from the answer.
      const matrix = randomMatrix(random, (det, m) => det !== 0 && !sameVector(m[basis], column(m, basis)));
      return { question, matrix, basis, ...arrowOptions(random, matrix, basis) };
    }
  }
}

export const checkGuess = (task: MatrixTask, option: number): boolean => option === task.correct;
