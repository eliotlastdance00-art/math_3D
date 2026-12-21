import { memo } from 'react';
import type { Outcome } from '../../domain/probability';
import { add, scale as times, type Vec3 } from '../../domain/vector';
import { xy } from './arrowHead';
import { lightOn } from './look';
import { toScene } from './matrixPicture';
import { backToFront, cellCentre, HALF, numberedEdges, outcomeRadius, visibleSides } from './outcomePicture';
import { toScreen, type Size, type View } from './view';

interface Props {
  dice: number;
  all: readonly Outcome[];
  /** Is the outcome one of the event's? */
  isInside: (outcome: Outcome) => boolean;
  view: View;
  size: Size;
}

const DICE_NAMES = ['a', 'b', 'c'] as const;
const DICE_COLORS = ['var(--axis-i)', 'var(--axis-j)', 'var(--axis-k)'] as const;

/**
 * Every outcome is a small cube at (a; b; c). Those of the event are large and red, the others
 * small and green: the event is told by size as well as by colour, and the inside stays in sight.
 */
export const OutcomeScene = memo(function OutcomeScene({ dice, all, isInside, view, size }: Props) {
  const scale = (Math.min(size.width, size.height) * 0.49) / outcomeRadius(dice);
  const place = (p: Vec3) => toScreen(toScene(p), view, scale, size);
  const sides = visibleSides(view).map(({ normal, corners }) => {
    const light = lightOn(toScene(normal), view) * 100;
    return {
      corners,
      inside: `color-mix(in srgb-linear, var(--cut) ${55 + light * 0.45}%, var(--edge))`,
      outside: `color-mix(in srgb-linear, var(--solid-high) ${light}%, var(--solid-low))`,
    };
  });
  return (
    <svg className="outcome-scene" width={size.width} height={size.height} aria-hidden="true">
      {backToFront(all, view).map((outcome) => {
        const kind = isInside(outcome) ? 'inside' : 'outside';
        const centre = cellCentre(outcome);
        return (
          <g key={outcome.join()} className={kind}>
            {sides.map((side, i) => (
              <polygon
                key={i}
                points={side.corners.map((corner) => xy(place(add(centre, times(corner, HALF[kind]))))).join(' ')}
                fill={side[kind]}
              />
            ))}
          </g>
        );
      })}
      {numberedEdges(dice, view, place).map(({ axis, numbers, name }) => (
        <g key={axis} className="die" fill={DICE_COLORS[axis]}>
          {[...numbers, name].map((p, i) => {
            const { x, y } = place(p);
            return (
              <text key={i} x={x} y={y} className={i === numbers.length ? 'die-name' : undefined}>
                {i === numbers.length ? DICE_NAMES[axis] : i + 1}
              </text>
            );
          })}
        </g>
      ))}
    </svg>
  );
});
