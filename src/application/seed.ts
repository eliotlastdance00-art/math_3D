export type Random = () => number;

/**
 * Numbers in [0, 1) that follow from a 32-bit seed: the same seed gives the same task on every
 * computer, so a link can carry a task as one short word. Mulberry32 (Tommy Ettinger, public domain).
 */
export function seeded(seed: number): Random {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;
  };
}

export const newSeed = (random: Random): number => Math.floor(random() * 2 ** 32) >>> 0;

/** The seed as it is written in a link: base 36, at most 7 letters. */
export const seedText = (seed: number): string => seed.toString(36);

export function parseSeed(text: string): number | null {
  if (!/^[0-9a-z]{1,7}$/.test(text)) return null;
  const seed = parseInt(text, 36);
  return seed < 2 ** 32 ? seed : null;
}

export interface Seeded<T> {
  seed: number;
  task: T;
}

/**
 * A task made from a fresh seed, of another kind than the one before, so the kinds come round
 * (interleaved practice). The task alone is in the seed: the link needs nothing else.
 */
export function nextSeeded<T extends { question: string }>(make: (random: Random) => T, previous: T | null, random: Random): Seeded<T> {
  let made: Seeded<T> | null = null;
  // Each try has another kind with a chance of 3 in 4: 64 tries leave about 1 in 10⁸ to the last.
  for (let i = 0; i < 64; i++) {
    const seed = newSeed(random);
    made = { seed, task: make(seeded(seed)) };
    if (made.task.question !== previous?.question) return made;
  }
  return made!;
}
