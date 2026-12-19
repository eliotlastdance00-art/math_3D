/** Where the graph of a sequence goes: the terms shown, the heights, and the marks on the axes. */

/** At least this many terms are drawn; more when n₀ is further, so it can be seen. */
export const FEWEST_SHOWN = 40;
export const MOST_SHOWN = 200;

/** How many terms to draw: n₀ and a quarter more, in tens, from 40 to 200. */
export function shownCount(n0: number | null): number {
  const wanted = n0 === null ? FEWEST_SHOWN : Math.ceil((n0 * 1.25) / 10) * 10;
  return Math.min(MOST_SHOWN, Math.max(FEWEST_SHOWN, wanted));
}

/**
 * The heights the graph shows: the terms drawn and the band (a − ε; a + ε), with a margin.
 * Terms far beyond the band and the rest (such as n² next to its first terms) still fit.
 */
export function heights(values: readonly number[], band: { a: number; epsilon: number } | null): { low: number; high: number } {
  const all = values.filter(Number.isFinite);
  if (band) all.push(band.a - band.epsilon, band.a + band.epsilon);
  if (all.length === 0) return { low: -1, high: 1 };
  let low = Math.min(...all);
  let high = Math.max(...all);
  if (high - low < 1e-9) [low, high] = [low - 1, high + 1];
  const margin = (high - low) * 0.08;
  return { low: low - margin, high: high + margin };
}

/** Round marks between low and high, about `count` of them: steps of 1, 2 or 5 times a power of ten. */
export function niceTicks(low: number, high: number, count = 5): number[] {
  const rough = (high - low) / count;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].map((k) => k * power).find((s) => s >= rough) ?? 10 * power;
  const ticks: number[] = [];
  for (let t = Math.ceil(low / step) * step; t <= high + step * 1e-9; t += step) ticks.push(Math.round(t / step) * step + 0);
  // Rounding a step such as 0,1 leaves 0,30000000000000004: kept to the step's own decimals.
  const decimals = Math.max(0, -Math.floor(Math.log10(step)));
  return ticks.map((t) => Number(t.toFixed(decimals)));
}
