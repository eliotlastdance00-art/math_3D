import type { RefObject } from 'react';
import type { Matrix3 } from '../../domain/matrix';
import { useI18n } from '../../i18n/I18nProvider';
import { MatrixScene } from '../scene/MatrixScene';
import type { Frame } from '../scene/matrixPicture';
import type { View } from '../scene/view';
import { TurningStage } from './TurningStage';

interface Props {
  ref: RefObject<HTMLDivElement | null>;
  matrix: Matrix3;
  showStart: boolean;
  frame: Frame;
  view: View;
  onView: (view: View) => void;
}

/** The picture, turned by dragging or with the arrow keys. */
export function MatrixStage({ ref, matrix, showStart, frame, view, onView }: Props) {
  const { m } = useI18n();
  return (
    <TurningStage ref={ref} view={view} onView={onView} label={m.matrix.turnLabel}>
      {(size) => <MatrixScene matrix={matrix} showStart={showStart} frame={frame} view={view} size={size} />}
    </TurningStage>
  );
}
