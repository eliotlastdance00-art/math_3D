import type { Ref } from 'react';
import { column, determinant, type Matrix3 } from '../../domain/matrix';
import { useI18n } from '../../i18n/I18nProvider';
import type { Frame } from '../scene/matrixPicture';
import type { View } from '../scene/view';
import { MatrixDrawing } from './MatrixDrawing';
import { INK, SHEET } from './paper';
import { COLUMN, Sheet } from './Sheet';
import { Blank } from './TaskSheet';

interface Props {
  ref: Ref<SVGSVGElement>;
  matrix: Matrix3;
  frame: Frame;
  view: View;
}

const BASES = ['i', 'j', 'k'] as const;
/** The drawn matrix, in sheet units. */
const ROW = 32;
const CELL = 66;
const FORMULA_HEIGHT = ROW * 3 + 22;

/** The task: the matrix, four questions, and the first cube to draw the new one onto. */
export function MatrixTaskSheet({ ref, matrix, frame, view }: Props) {
  const { m } = useI18n();
  const t = m.matrix.sheet;
  const formula = useFormula(matrix);
  return (
    <Sheet ref={ref} title={m.sheet.task} sentences={[t.given, ...t.questions]} room={{ after: 1, ...formula }}>
      {() => (
        <>
          <Blank label={m.sheet.pupil} from={24} to={COLUMN - 26} />
          <Blank label={t.group} from={COLUMN} to={SHEET.width - 24} />
          <g transform="translate(8 130)">
            <MatrixDrawing matrix={matrix} frame={frame} view={view} isAnswer={false} />
          </g>
        </>
      )}
    </Sheet>
  );
}

/** The answer: each numbered question answered, and the new cube over the dotted first one. */
export function MatrixAnswerSheet({ ref, matrix, frame, view }: Props) {
  const { m, exact } = useI18n();
  const t = m.matrix.sheet;
  const formula = useFormula(matrix);
  const det = determinant(matrix);
  const sentences = [
    t.det(exact(det)),
    det === 0 ? t.volumeFlat : Math.abs(det) === 1 ? t.volumeSame : t.volume(exact(Math.abs(det))),
    det === 0 ? t.shape.flat : det < 0 ? t.shape.mirror : t.shape.kept,
    t.columns,
    ...BASES.map((name, j) => `A·${name} = ${m.matrix.vector(column(matrix, j as 0 | 1 | 2).map(exact))}`),
  ];
  return (
    <Sheet ref={ref} title={m.sheet.answer} sentences={sentences} room={{ after: 0, ...formula }}>
      {() => (
        <g transform="translate(8 130)">
          <MatrixDrawing matrix={matrix} frame={frame} view={view} isAnswer />
        </g>
      )}
    </Sheet>
  );
}

/** "A =" and the matrix in square brackets, with how it is read out. */
function useFormula(matrix: Matrix3) {
  const { m, exact } = useI18n();
  return {
    height: FORMULA_HEIGHT,
    label: m.matrix.sheet.rows(matrix.map((row) => m.matrix.vector(row.map(exact)))),
    draw: (top: number) => <Formula matrix={matrix} top={top} entry={exact} />,
  };
}

function Formula({ matrix, top, entry }: { matrix: Matrix3; top: number; entry: (value: number) => string }) {
  const left = COLUMN + 50;
  const right = left + CELL * 3 + 8;
  const [from, to] = [top + 4, top + 4 + ROW * 3 + 6];
  const bracket = (x: number, inward: number) => (
    <>
      <line x1={x} y1={from} x2={x} y2={to} />
      <line x1={x} y1={from} x2={x + inward} y2={from} />
      <line x1={x} y1={to} x2={x + inward} y2={to} />
    </>
  );
  return (
    <g fontSize="20">
      <text x={COLUMN} y={(from + to) / 2 + 7}>
        A =
      </text>
      <g stroke={INK} strokeWidth="1.6">
        {bracket(left, 7)}
        {bracket(right, -7)}
      </g>
      {matrix.map((row, i) =>
        row.map((value, j) => (
          <text key={`${i}${j}`} x={left + 4 + CELL * (j + 0.5)} y={from + ROW * (i + 1) - 6} textAnchor="middle">
            {entry(value)}
          </text>
        )),
      )}
    </g>
  );
}
