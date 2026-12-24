import type { RoundPlane, RoundSolid } from '../../domain/roundSolids';
import { isShownExactly } from '../../i18n/format';
import type { Messages } from '../../i18n/messages';

type Texts = Messages['round'];
type Show = (value: number) => string;

const DEGREE = Math.PI / 180;

/** "= 4" when the number shown is exact, "≈ 3,1" when it is rounded. */
export const signed = (n: Show, value: number): string => `${isShownExactly(value) ? '=' : '≈'} ${n(value)}`;

/** The solid and the plane in words, as a task or a sheet gives them. */
export function givenText(t: Texts, n: Show, solid: RoundSolid, plane: RoundPlane): string {
  if (solid.kind === 'sphere') return `${t.task.solid.sphere(n(solid.R))} ${t.task.plane.centre(n(Math.abs(plane.at - solid.R)))}`;
  const shown = solid.kind === 'cone' ? t.task.solid.cone(n(solid.r), n(solid.h)) : t.task.solid.cylinder(n(solid.r), n(solid.h));
  const where =
    plane.tilt === 0 ? t.task.plane.level(n(plane.at)) : plane.tilt === 90 ? t.task.plane.upright(n(plane.at)) : t.task.plane.tilted(n(plane.tilt), n(plane.at));
  return `${shown} ${where}`;
}

/** Why a cone's curve is what it is, θ against γ; null for a cylinder or a sphere. */
export function ruleText(t: Texts, n: Show, solid: RoundSolid, { tilt }: RoundPlane): string | null {
  if (solid.kind !== 'cone') return null;
  const gamma = Math.atan2(solid.h, solid.r) / DEGREE;
  if (tilt === 0) return t.rule.level;
  if (Math.abs(tilt - gamma) < 1e-9) return t.rule.equal(signed(n, gamma));
  return tilt < gamma ? t.rule.less(n(tilt), signed(n, gamma)) : t.rule.more(n(tilt), signed(n, gamma));
}
