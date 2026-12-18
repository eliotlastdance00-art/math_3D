import { useRef, type KeyboardEvent, type PointerEvent, type RefObject } from 'react';
import type { Matrix3 } from '../../domain/matrix';
import { useI18n } from '../../i18n/I18nProvider';
import { MatrixScene } from '../scene/MatrixScene';
import type { Frame } from '../scene/matrixPicture';
import { useSize } from '../scene/useSize';
import { turnBy, type View } from '../scene/view';

/** Pixels of turning for one press of an arrow key, as in Kesik. */
const KEY_TURN = 16;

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
  const size = useSize(ref);
  const drag = useRef<{ pointer: number; x: number; y: number } | null>(null);

  const onPointerDown = (event: PointerEvent<SVGSVGElement>) => {
    if (drag.current) return;
    drag.current = { pointer: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const held = drag.current;
    if (held?.pointer !== event.pointerId) return;
    onView(turnBy(view, event.clientX - held.x, event.clientY - held.y));
    drag.current = { ...held, x: event.clientX, y: event.clientY };
  };
  const onPointerEnd = (event: PointerEvent<SVGSVGElement>) => {
    if (drag.current?.pointer === event.pointerId) drag.current = null;
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-KEY_TURN, 0],
      ArrowRight: [KEY_TURN, 0],
      ArrowUp: [0, -KEY_TURN],
      ArrowDown: [0, KEY_TURN],
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    onView(turnBy(view, ...move));
  };

  return (
    <div className="canvas" ref={ref}>
      {size && <MatrixScene matrix={matrix} showStart={showStart} frame={frame} view={view} size={size} />}
      <svg
        className="controls"
        role="group"
        tabIndex={0}
        aria-label={m.matrix.turnLabel}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onKeyDown={onKeyDown}
      />
    </div>
  );
}
