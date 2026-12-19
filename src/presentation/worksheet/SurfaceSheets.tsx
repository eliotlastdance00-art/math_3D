import { useMemo, type Ref } from 'react';
import { sheetLevels, tangentPlane, type TangentPlane } from '../../application/surfaceSheet';
import type { Formula } from '../../domain/formula';
import { SQUARE } from '../../domain/surface';
import { useI18n } from '../../i18n/I18nProvider';
import { planeEquations, prettyFormula } from '../text/surfaceText';
import { LevelMap } from './LevelMap';
import { SHEET } from './paper';
import { COLUMN, Sheet } from './Sheet';
import { Blank } from './TaskSheet';

interface Props {
  ref: Ref<SVGSVGElement>;
  formula: string;
  f: Formula;
  /** A(x₀; y₀), where the derivatives are asked. */
  point: { x0: number; y0: number };
}

/** The task: the function, the levels to draw on the empty xy plane, and the questions at A. */
export function SurfaceTaskSheet({ ref, formula, f, point }: Props) {
  const { m, exact } = useI18n();
  const facts = useFacts(f, point);
  const t = m.surface.sheet;
  const sentences = [
    t.given(prettyFormula(formula)),
    ...(facts.levels.length > 0 ? [t.levels(facts.levels.map(exact).join('; '))] : []),
    ...(facts.plane ? [t.partials(m.matrix.vector([exact(point.x0), exact(point.y0)])), t.plane] : []),
  ];
  return (
    <Sheet ref={ref} title={m.sheet.task} sentences={sentences}>
      {() => (
        <>
          <Blank label={m.sheet.pupil} from={24} to={COLUMN - 26} />
          <Blank label={m.matrix.sheet.group} from={COLUMN} to={SHEET.width - 24} />
          <g transform="translate(8 130)">
            <LevelMap f={f} levels={[]} show={exact} />
          </g>
        </>
      )}
    </Sheet>
  );
}

/** The answer: the curves drawn and named, the derivatives and the plane through A. */
export function SurfaceAnswerSheet({ ref, formula, f, point }: Props) {
  const { m, exact } = useI18n();
  const { levels, plane } = useFacts(f, point);
  const t = m.surface.sheet;
  const sentences = [t.given(prettyFormula(formula))];
  if (levels.length > 0) sentences.push(t.levelsDrawn(levels.map(exact).join('; ')));
  if (plane) {
    const is = plane.isExact ? '=' : '≈';
    const where = m.matrix.vector([exact(plane.x0), exact(plane.y0), exact(plane.z0)]);
    sentences.push(t.partialsAre(where, is, exact(plane.fx), exact(plane.fy)), t.planeIs(...planeEquations(plane, is, exact)));
  }
  return (
    <Sheet ref={ref} title={m.sheet.answer} sentences={sentences}>
      {() => (
        <g transform="translate(8 130)">
          <LevelMap f={f} levels={levels} show={exact} />
        </g>
      )}
    </Sheet>
  );
}

function useFacts(f: Formula, { x0, y0 }: Props['point']): { levels: number[]; plane: TangentPlane | null } {
  return useMemo(() => ({ levels: sheetLevels(f, SQUARE), plane: tangentPlane(f, x0, y0) }), [f, x0, y0]);
}
