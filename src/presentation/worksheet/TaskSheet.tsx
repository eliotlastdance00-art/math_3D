import type { Ref } from 'react';
import type { Points } from '../../application/points';
import type { Solid } from '../../domain/solids';
import { useI18n } from '../../i18n/I18nProvider';
import type { View } from '../scene/view';
import { Drawing } from './Drawing';
import { INK, SHEET } from './paper';
import { COLUMN, Sheet } from './Sheet';
import { useGiven } from './useGiven';

interface Props {
  ref: Ref<SVGSVGElement>;
  solid: Solid;
  points: Points;
  view: View;
}

export function TaskSheet({ ref, solid, points, view }: Props) {
  const { m } = useI18n();
  const given = useGiven(solid, points);
  return (
    <Sheet ref={ref} title={m.sheet.task} sentences={[...given, m.sheet.build, m.sheet.find]}>
      {() => (
        <>
          <Blank label={m.sheet.pupil} from={24} to={COLUMN - 26} />
          <Blank label={m.sheet.className} from={COLUMN} to={SHEET.width - 24} />
          <g transform="translate(8 130)">
            <Drawing solid={solid} points={points} view={view} />
          </g>
        </>
      )}
    </Sheet>
  );
}

/** A line to write on, with its name below. */
export function Blank({ label, from, to }: { label: string; from: number; to: number }) {
  return (
    <>
      <line x1={from} y1="32" x2={to} y2="32" stroke={INK} strokeWidth="1" />
      <text x={from} y="48" fontSize="13" fill="#555555">
        {label}
      </text>
    </>
  );
}
