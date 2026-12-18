import { useRef, type KeyboardEvent, type PointerEvent, type ReactNode, type RefObject } from 'react';
import { useSize } from '../scene/useSize';
import { turnBy, type Size, type View } from '../scene/view';

/** Pixels of turning for one press of an arrow key, as in Kesik. */
const KEY_TURN = 16;
const KEY_MOVES: Record<string, [number, number]> = {
  ArrowLeft: [-KEY_TURN, 0],
  ArrowRight: [KEY_TURN, 0],
  ArrowUp: [0, -KEY_TURN],
  ArrowDown: [0, KEY_TURN],
};

interface Props {
  ref: RefObject<HTMLDivElement | null>;
  view: View;
  onView: (view: View) => void;
  /** Read out on the layer that takes the drag and the keys. */
  label: string;
  /** Draws the picture at the size of the canvas. */
  children: (size: Size) => ReactNode;
}

/** A picture turned by dragging or with the arrow keys: Matrisa and Funksiýa alike. */
export function TurningStage({ ref, view, onView, label, children }: Props) {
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
    const move = KEY_MOVES[event.key];
    if (!move) return;
    event.preventDefault();
    onView(turnBy(view, ...move));
  };

  return (
    <div className="canvas" ref={ref}>
      {size && children(size)}
      <svg
        className="controls"
        role="group"
        tabIndex={0}
        aria-label={label}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onKeyDown={onKeyDown}
      />
    </div>
  );
}
