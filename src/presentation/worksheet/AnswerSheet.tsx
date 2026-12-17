import type { Ref } from 'react';
import { cutPieces } from '../../application/cutting';
import type { Points } from '../../application/points';
import { at } from '../../domain/at';
import type { Solid } from '../../domain/solids';
import { scale } from '../../domain/vector';
import { useI18n } from '../../i18n/I18nProvider';
import { layoutShape, trueShape } from '../scene/trueShape';
import { turn, viewOfCut, type ScreenPoint, type Size, type View } from '../scene/view';
import { Drawing } from './Drawing';
import { INK, SHEET } from './paper';
import { COLUMN, Sheet } from './Sheet';
import { useGiven } from './useGiven';

/** Below this the section is seen almost from its edge, and the drawing shows only a line. */
const CLEAR_FACING = 0.35;

interface Props {
  ref: Ref<SVGSVGElement>;
  solid: Solid;
  points: Points;
  view: View;
}

export function AnswerSheet({ ref, solid, points, view }: Props) {
  const { m, n, area } = useI18n();
  const given = useGiven(solid, points);
  const { section } = cutPieces(solid, points);
  const towards = turn(section.normal, view)[2];
  // The same angle as the task, unless the section could not be seen from there.
  const { view: clearView, facing } =
    Math.abs(towards) >= CLEAR_FACING
      ? { view, facing: scale(section.normal, Math.sign(towards)) }
      : viewOfCut(section.normal, view);
  const polygon = at(m.polygons, section.sides.length - 3);
  return (
    <Sheet ref={ref} title={m.sheet.answer} sentences={[...given, m.sheet.result(polygon), area(section.area)]}>
      {(bottom) => (
        <>
          <g transform="translate(8 130)">
            <Drawing solid={solid} points={points} view={clearView} section={section} />
          </g>
          <g transform={`translate(${COLUMN} ${bottom + 8})`}>
            <Shape
              shape={trueShape(section, facing)}
              lengths={section.sides.map(n)}
              box={{ width: SHEET.width - COLUMN - 24, height: Math.min(230, SHEET.height - bottom - 16) }}
            />
          </g>
        </>
      )}
    </Sheet>
  );
}

interface ShapeProps {
  shape: readonly ScreenPoint[];
  lengths: readonly string[];
  box: Size;
}

function Shape({ shape, lengths, box }: ShapeProps) {
  const { corners, labels } = layoutShape(shape, box);
  return (
    <>
      <polygon
        points={corners.map((p) => `${p.x},${p.y}`).join(' ')}
        fill="#d9d9d9"
        stroke={INK}
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {labels.map((p, i) => (
        <text key={i} x={p.x} y={p.y + 6} textAnchor="middle" fontSize="17">
          {at(lengths, i)}
        </text>
      ))}
    </>
  );
}
