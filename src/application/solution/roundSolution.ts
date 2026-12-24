import type { RoundTask } from '../roundTask';
import { num, step, type Step } from './step';

const DEGREE = Math.PI / 180;
const isWhole = (x: number) => Math.abs(x - Math.round(x)) < 1e-9;
const rounded = (x: number, digits: number) => Math.round(x * 10 ** digits) / 10 ** digits;
/** "= 45" for a whole number, "≈ 63.4" otherwise. */
const value = (x: number, digits = 1) => (isWhole(x) ? `= ${num(Math.round(x))}` : `≈ ${num(rounded(x, digits))}`);
/** The number alone, as `value` writes it. */
const bare = (x: number, digits = 1) => num(isWhole(x) ? Math.round(x) : rounded(x, digits));

/** θ against γ = arctg(h/r): the curve on the cone's side. */
function coneSteps(r: number, h: number, tilt: number): Step[] {
  if (tilt === 0) return [step('roundLevel', 'θ = 0°')];
  const gamma = Math.atan2(h, r) / DEGREE;
  const sign = Math.abs(tilt - gamma) < 1e-9 ? '=' : tilt < gamma ? '<' : '>';
  return [
    step('roundGamma', `γ = arctg(h/r) = arctg(${h}/${r}) ${value(gamma)}°`),
    step('roundCompare', sign === '=' ? `θ = γ = ${bare(gamma)}°` : `θ = ${tilt}° ${sign} γ ${value(gamma)}°`),
  ];
}

/** r² = R² − d², d being the plane's distance from the centre, as the task gives it. */
function rightStep(R: number, at: number): { line: Step; square: number } {
  const d = Math.abs(at - R);
  const square = R * R - d * d;
  return { line: step('roundRight', `r² = R² − d² = ${R}² − ${d}² = ${R * R} − ${d * d} = ${square}`), square };
}

/** The lowest and highest points of the cylinder's ellipse, against the bases at 0 and h. */
function reachStep(r: number, h: number, tilt: number, at: number): Step {
  const reach = r * Math.tan(tilt * DEGREE);
  const [low, high] = [at - reach, at + reach];
  const lowSign = low >= 0 ? '≥' : '<';
  const highSign = high <= h ? '≤' : '>';
  const holds = (x: number, sign: string, bound: number) => (sign === '≥' ? x >= bound : sign === '<' ? x < bound : sign === '≤' ? x <= bound : x > bound);
  // One decimal, unless rounding would put an end on the wrong side of a base.
  const digits = holds(rounded(low, 1), lowSign, 0) && holds(rounded(high, 1), highSign, h) ? 1 : 2;
  const shown = bare(reach, digits);
  return step(
    'roundReach',
    `r·tg θ = ${r}·tg ${tilt}° ${value(reach, digits)}`,
    `${num(at)} − ${shown} ${value(low, digits)} ${lowSign} 0`,
    `${num(at)} + ${shown} ${value(high, digits)} ${highSign} ${h}`,
  );
}

/** How the task's answer is worked out by hand. */
export function roundSolution({ question, solid, plane: { tilt, at } }: RoundTask): Step[] {
  if (solid.kind === 'sphere') {
    const { line, square } = rightStep(solid.R, at);
    if (question === 'sectionArea') return [line, step('roundCircleArea', `S = πr² = ${square}π`)];
    return [line, step('roundRoot', `r = √${square} = ${num(Math.round(Math.sqrt(square)))}`)];
  }
  const { r, h } = solid;
  if (solid.kind === 'cone') return coneSteps(r, h, tilt);
  if (tilt === 0) return [step('roundLevel', 'θ = 0°')];
  if (tilt === 90) return [step('roundUpright', 'θ = 90°', `${num(at)} < r = ${r}`)];
  if (question === 'cylinderShape') return [reachStep(r, h, tilt, at)];
  const cos = Math.cos(tilt * DEGREE);
  const a = r / cos;
  return [
    step('roundAxes', `b = r = ${r}`, `a = r/cos θ = ${r}/cos ${tilt}° = ${r}/${num(rounded(cos, 3))} ${value(a)}`),
    step('roundEllipseArea', `S = πab = π·${bare(a)}·${r} ${value(a * r)}π`),
  ];
}
