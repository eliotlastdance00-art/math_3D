import type { Points } from '../../application/points';
import { at } from '../../domain/at';
import type { Solid } from '../../domain/solids';
import { useI18n } from '../../i18n/I18nProvider';

/** The sizes and the places of P, Q, R: enough to solve the task without this site. */
export function useGiven(solid: Solid, points: Points): string[] {
  const { m, n } = useI18n();
  return [
    m.sheet.given(solid.spec),
    ...points.map(({ edge, distance }, i) => {
      const { a, b } = at(solid.edges, edge);
      const [from, to] = [at(solid.labels, a), at(solid.labels, b)];
      return m.sheet.pointOn(at(['P', 'Q', 'R'], i), from, to, n(distance));
    }),
  ];
}
