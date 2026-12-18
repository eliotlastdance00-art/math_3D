import { lazy, Suspense, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from 'react';
import type { Pieces } from '../../application/cutting';
import {
  hopPoint,
  replacePoint,
  slidePoint,
  snapDistance,
  type PointIndex,
  type Points,
} from '../../application/points';
import { measures } from '../../application/sizes';
import { at } from '../../domain/at';
import { pointAt } from '../../domain/section';
import type { Solid } from '../../domain/solids';
import { useI18n } from '../../i18n/I18nProvider';
import { ErrorBoundary } from '../atoms/ErrorBoundary';
import { PointHandle } from '../molecules/PointHandle';
import { SizeLetters } from '../molecules/SizeLetters';
import { FlatScene } from '../scene/FlatScene';
import { placeLetters } from '../scene/letterPlaces';
import { useSize } from '../scene/useSize';
import { nearestEdgePoints, scaleFor, toScreen, turnBy, type Size, type View } from '../scene/view';

const SolidScene = lazy(() => import('../scene/SolidScene'));

const NAMES = ['P', 'Q', 'R'] as const;
const INDICES: readonly PointIndex[] = [0, 1, 2];
/** Pixels: how close a finger must come to take hold of a point. */
const REACH = 30;
/** Pixels of turning for one press of an arrow key. */
const KEY_TURN = 16;

interface ControlsProps {
  solid: Solid;
  points: Points;
  view: View;
  onPoints: (points: Points) => void;
  onView: (view: View) => void;
}

interface Props extends ControlsProps {
  ref: RefObject<HTMLDivElement | null>;
  pieces: Pieces | null;
  gap: number;
}

export function CutStage({ ref, pieces, gap, ...controls }: Props) {
  const { solid, view } = controls;
  const size = useSize(ref);
  /** Until the 3D scene has drawn something, the flat one stands in for it. */
  const [isDrawn, setDrawn] = useState(false);
  if (!size) return <div className="canvas" ref={ref} />;
  const scene = { solid, pieces, gap, view, scale: scaleFor(solid, size) };
  const flat = <FlatScene {...scene} size={size} />;
  return (
    <div className="canvas" ref={ref}>
      {!isDrawn && flat}
      <ErrorBoundary fallback={isDrawn && flat}>
        <Suspense>
          <SolidScene {...scene} onDrawn={() => setDrawn(true)} />
        </Suspense>
      </ErrorBoundary>
      <Controls {...controls} size={size} isWhole={!pieces || gap === 0} />
    </div>
  );
}

interface Drag {
  pointer: number;
  /** The point being moved, or `null` when the solid is being turned. */
  index: PointIndex | null;
  x: number;
  y: number;
}

/** An SVG layer over the drawing: it catches the pointer and holds the three points. */
function Controls({ solid, points, view, onPoints, onView, size, isWhole }: ControlsProps & { size: Size; isWhole: boolean }) {
  const { m, n } = useI18n();
  const drag = useRef<Drag | null>(null);
  const scale = scaleFor(solid, size);
  const positions = points.map((p) => toScreen(pointAt(solid, p), view, scale, size));

  const cursorOf = (event: PointerEvent<SVGSVGElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };

  const onPointerDown = (event: PointerEvent<SVGSVGElement>) => {
    if (drag.current) return;
    const cursor = cursorOf(event);
    const gap = (i: PointIndex) =>
      Math.hypot(at(positions, i).x - cursor.x, at(positions, i).y - cursor.y);
    const nearest = INDICES.reduce((best, i) => (gap(i) < gap(best) ? i : best));
    drag.current = {
      pointer: event.pointerId,
      index: gap(nearest) < REACH ? nearest : null,
      ...cursor,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    const held = drag.current;
    if (held?.pointer !== event.pointerId) return;
    const cursor = cursorOf(event);
    if (held.index === null) {
      onView(turnBy(view, cursor.x - held.x, cursor.y - held.y));
      drag.current = { ...held, ...cursor };
      return;
    }
    const current = points[held.index].edge;
    const candidates = nearestEdgePoints(solid, cursor, current, view, scale, size);
    // Only the two closest edges: otherwise a forbidden edge would throw the point far away.
    for (const { edge, distance } of candidates.slice(0, 2)) {
      const snapped = { edge, distance: snapDistance(at(solid.edges, edge).length, distance) };
      const moved = replacePoint(solid, points, held.index, snapped);
      if (moved) {
        onPoints(moved);
        return;
      }
    }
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
    <svg
      className="controls"
      role="group"
      tabIndex={0}
      aria-label={m.turnLabel}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onKeyDown={onKeyDown}
    >
      {isWhole && (
        <SizeLetters letters={placeLetters(measures(solid), positions, view, scale, size)} />
      )}
      {INDICES.map((i) => {
        const { edge, distance } = points[i];
        const { a, b, length } = at(solid.edges, edge);
        const [from, to] = [at(solid.labels, a), at(solid.labels, b)];
        return (
          <PointHandle
            key={i}
            name={NAMES[i]}
            label={m.pointLabel(NAMES[i])}
            value={distance}
            max={Math.round(length * 10) / 10}
            valueText={m.pointPlace(from, to, n(distance))}
            position={at(positions, i)}
            onSlide={(direction) => onPoints(slidePoint(solid, points, i, direction))}
            onHop={(direction) => onPoints(hopPoint(solid, points, i, direction))}
          />
        );
      })}
    </svg>
  );
}
