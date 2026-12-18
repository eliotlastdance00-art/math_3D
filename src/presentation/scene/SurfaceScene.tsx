import type { ReactNode } from 'react';
import type { Grid } from '../../domain/surface';
import { mean, scale as times, sub, type Vec3 } from '../../domain/vector';
import { beyond, head, xy } from './arrowHead';
import { lightOn } from './look';
import { toScene } from './matrixPicture';
import { axisEnds, midpoint, nearness, pieces, surfaceFaces, type CutPlane, type SurfaceFrame } from './surfacePicture';
import { toScreen, type ScreenPoint, type Size, type View } from './view';

/** A line drawn among the faces of the surface, so that the surface can hide part of it. */
export interface SceneLine {
  a: Vec3;
  b: Vec3;
  color: string;
  width: number;
  dash?: string;
}

/** A see-through tile of a cutting plane, sorted among the faces like them. */
export interface ScenePane {
  points: Vec3[];
  color: string;
}

interface Props {
  grid: Grid;
  frame: SurfaceFrame;
  view: View;
  size: Size;
  /** Cuts, curves and tangents, in the book's coordinates. */
  lines?: readonly SceneLine[];
  panes?: readonly ScenePane[];
  /** The plane of the cut: the surface on the viewer's side of it is drawn faintly. */
  cut?: CutPlane | null;
  /** Drawn over everything: points and letters. */
  children?: (place: (p: Vec3) => ScreenPoint) => ReactNode;
}

const AXES = ['x', 'y', 'z'] as const;
const AXIS_PIECES = 16;
/** A line lying on the surface must not sink into it: a little nearer than its own place. */
const LINE_LIFT = 0.04;
/** The part of the surface in front of the cut: there, but out of the way. */
const FADED = 0.14;

/**
 * The graph of z = f(x, y): the cells of the surface from the back to the front (a painter's
 * picture), the upper side in the solid colour and the under side in the cut colour.
 */
export function SurfaceScene({ grid, frame, view, size, lines = [], panes = [], cut = null, children }: Props) {
  const scale = (Math.min(size.width, size.height) * 0.46) / frame.radius;
  const centre = toScene(frame.centre);
  const place = (p: Vec3) => toScreen(sub(toScene(p), centre), view, scale, size);
  const lift = LINE_LIFT * frame.radius;

  const axisLines: SceneLine[] = AXES.flatMap((_, i) => {
    const [a, b] = axisEnds(i as 0 | 1 | 2, frame);
    return pieces(a, b, AXIS_PIECES).map(([p, q]) => ({ a: p, b: q, color: 'var(--ink-soft)', width: 1.5 }));
  });
  const marks = [
    ...surfaceFaces(grid, view, cut).map((face) => ({ depth: face.depth, face })),
    ...panes.map((pane) => ({ depth: nearness(mean(pane.points), view), pane })),
    ...[...axisLines, ...lines].map((line) => ({ depth: nearness(midpoint(line.a, line.b), view) + lift, line })),
  ].sort((p, q) => p.depth - q.depth);

  return (
    <svg className="surface-scene" width={size.width} height={size.height} aria-hidden="true">
      {marks.map((mark, i) => {
        if ('face' in mark) {
          const { points, normal, isTop, isFaded } = mark.face;
          const outward = isTop ? normal : times(normal, -1);
          const light = lightOn(toScene(outward), view) * 100;
          const fill = isTop
            ? `color-mix(in srgb-linear, var(--solid-high) ${light}%, var(--solid-low))`
            : `color-mix(in srgb-linear, var(--cut) ${55 + light * 0.45}%, var(--edge))`;
          return (
            <polygon
              key={i}
              points={points.map(place).map(xy).join(' ')}
              fill={fill}
              fillOpacity={isFaded ? FADED : 1}
              // The grid of cells, faint: it shows how the surface bends.
              stroke={isFaded ? 'none' : `color-mix(in srgb-linear, ${fill} 78%, var(--edge))`}
              strokeWidth={0.7}
              strokeLinejoin="round"
            />
          );
        }
        if ('pane' in mark) {
          const { points, color } = mark.pane;
          return <polygon key={i} points={points.map(place).map(xy).join(' ')} fill={color} fillOpacity={0.16} />;
        }
        const { a, b, color, width, dash } = mark.line;
        const [p, q] = [place(a), place(b)];
        return (
          <line key={i} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={color} strokeWidth={width} strokeDasharray={dash} strokeLinecap="round" />
        );
      })}
      <g className="axes">
        {AXES.map((name, i) => {
          const [from, to] = axisEnds(i as 0 | 1 | 2, frame).map(place) as [ScreenPoint, ScreenPoint];
          const arrow = head(from, to, 11);
          const label = beyond(from, to, 14);
          return (
            <g key={name}>
              {arrow && <polygon points={arrow} fill="var(--ink-soft)" />}
              <text x={label.x} y={label.y} className="axis-name">
                {name}
              </text>
            </g>
          );
        })}
      </g>
      {children?.(place)}
    </svg>
  );
}
