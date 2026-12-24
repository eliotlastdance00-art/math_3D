/** What the site sends the tutor: the task as the student sees it, its solution, and the talk so far. */
export const LANGUAGES = ['tk', 'ru', 'en'] as const;
export type Language = (typeof LANGUAGES)[number];
export const TOOLS = ['kesik', 'matrisa', 'funksiya', 'yzygiderlik', 'ahtimallyk', 'aylanma'] as const;
export type Tool = (typeof TOOLS)[number];

export interface TutorTurn {
  role: 'student' | 'tutor';
  text: string;
}

export interface TutorRequest {
  language: Language;
  tool: Tool;
  /** The task as it is on the page. */
  task: string;
  /** The right answer, which the site has already worked out. */
  answer: string;
  /** The worked solution, step by step: the tutor explains it and does not work it out anew. */
  steps: readonly string[];
  /** What the student chose; null before the guess, when the answer must not be told. */
  guess: string | null;
  /** Oldest first; the last one is the student's. */
  turns: readonly TutorTurn[];
}

/** Long enough for any task of the five tools, short enough to keep each call cheap. */
export const LIMITS = { task: 1500, answer: 200, step: 400, steps: 20, turn: 600, turns: 12 } as const;

const isText = (value: unknown, max: number): value is string => typeof value === 'string' && value.trim().length > 0 && value.length <= max;
const isOneOf = <T extends string>(items: readonly T[], value: unknown): value is T => items.some((item) => item === value);

/** The request, or null when anything in it is missing, too long or of the wrong kind. */
export function readRequest(body: unknown): TutorRequest | null {
  if (typeof body !== 'object' || body === null) return null;
  const { language, tool, task, answer, steps, guess, turns } = body as Record<string, unknown>;
  if (!isOneOf(LANGUAGES, language) || !isOneOf(TOOLS, tool)) return null;
  if (!isText(task, LIMITS.task) || !isText(answer, LIMITS.answer)) return null;
  if (!Array.isArray(steps) || steps.length > LIMITS.steps || !steps.every((step) => isText(step, LIMITS.step))) return null;
  if (guess !== null && !isText(guess, LIMITS.answer)) return null;
  if (!Array.isArray(turns) || turns.length === 0 || turns.length > LIMITS.turns) return null;
  const read = turns.map((turn: unknown) => {
    if (typeof turn !== 'object' || turn === null) return null;
    const { role, text } = turn as Record<string, unknown>;
    return isOneOf(['student', 'tutor'] as const, role) && isText(text, LIMITS.turn) ? { role, text } : null;
  });
  if (read.some((turn) => turn === null) || read.at(-1)?.role !== 'student') return null;
  return { language, tool, task, answer, steps: steps as string[], guess, turns: read as TutorTurn[] };
}
