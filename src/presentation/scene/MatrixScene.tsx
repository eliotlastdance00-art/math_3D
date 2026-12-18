import { column, IDENTITY, type Matrix3 } from '../../domain/matrix';
import { scale as times, sub, type Vec3 } from '../../domain/vector';
import { DASH, lightOn, WIDTH } from './look';
import { cubeAfter, toScene, type Frame } from './matrixPicture';
import { toScreen, type ScreenPoint, type Size, type View } from './view';

interface Props {
  /** The matrix at this moment of the animation. */
  matrix: Matrix3;
  /** Whether the first cube is shown as a faint outline. */
  showStart: boolean;
  frame: Frame;
  view: View;
  size: Size;
}

const ARROWS = [
  { name: 'i', color: 'var(--axis-i)' },
  { name: 'j', color: 'var(--axis-j)' },
  { name: 'k', color: 'var(--axis-k)' },
] as const;
const AXES = ['x', 'y', 'z'] as const;
/** Pixels. */
const HEAD = 11;
const ARROW_WIDTH = 4;

const scaleFor = (frame: Frame, { width, height }: Size) => (Math.min(width, height) * 0.44) / frame.radius;

const xy = ({ x, y }: ScreenPoint) => `${x},${y}`;

/** A triangle at `to`, pointing away from `from`; nothing when the line is too short to show one. */
function head(from: ScreenPoint, to: ScreenPoint): string | null {
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  const length = Math.hypot(dx, dy);
  if (length < HEAD) return null;
  const [ux, uy] = [dx / length, dy / length];
  const back = { x: to.x - ux * HEAD, y: to.y - uy * HEAD };
  const side = HEAD * 0.45;
  return [to, { x: back.x - uy * side, y: back.y + ux * side }, { x: back.x + uy * side, y: back.y - ux * side }]
    .map(xy)
    .join(' ');
}

/** Where to write a letter: a little past the tip, in the direction of the line. */
function beyond(from: ScreenPoint, to: ScreenPoint, gap = 14): ScreenPoint {
  const [dx, dy] = [to.x - from.x, to.y - from.y];
  const length = Math.hypot(dx, dy) || 1;
  return { x: to.x + (dx / length) * gap, y: to.y + (dy / length) * gap };
}

/**
 * The textbook picture of a matrix: the axes, the first cube faintly, the cube after the
 * matrix, the first cube's outline over it, and the arrows where i, j and k go. A parallelepiped is convex, so drawing the
 * faces that look at the viewer is enough. A mirror shows the inner side, in the cut colour.
 */
export function MatrixScene({ matrix, showStart, frame, view, size }: Props) {
  const scale = scaleFor(frame, size);
  const place = (p: Vec3) => toScreen(sub(p, frame.centre), view, scale, size);
  const origin = place([0, 0, 0]);
  const cube = cubeAfter(matrix, view);
  const start = cubeAfter(IDENTITY, view);

  const fill = (normal: Vec3) => {
    const light = lightOn(normal, view) * 100;
    return cube.showsInside
      ? `color-mix(in srgb-linear, var(--cut) ${55 + light * 0.45}%, var(--edge))`
      : `color-mix(in srgb-linear, var(--solid-high) ${light}%, var(--solid-low))`;
  };

  return (
    <svg className="matrix-scene" width={size.width} height={size.height} aria-hidden="true">
      <g className="axes">
        {AXES.map((name, i) => {
          const direction = toScene(column(IDENTITY, i as 0 | 1 | 2));
          const [from, to] = [place(times(direction, -frame.axis)), place(times(direction, frame.axis))];
          const arrow = head(origin, to);
          const label = beyond(origin, to);
          return (
            <g key={name}>
              <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke="var(--ink-soft)" strokeWidth={1.5} />
              {arrow && <polygon points={arrow} fill="var(--ink-soft)" />}
              <text x={label.x} y={label.y} className="axis-name">
                {name}
              </text>
            </g>
          );
        })}
      </g>
      <g className="cube">
        {cube.faces
          .filter((face) => cube.isFlat || face.isFront)
          .map(({ points, normal }, i) => (
            <polygon
              key={i}
              points={points.map(place).map(xy).join(' ')}
              fill={cube.isFlat ? 'var(--solid-low)' : fill(normal)}
              fillOpacity={cube.isFlat ? 0.35 : 1}
            />
          ))}
        {cube.edges.map(({ a, b, isVisible }, i) => {
          const [p, q] = [place(a), place(b)];
          return (
            <line
              key={i}
              x1={p.x}
              y1={p.y}
              x2={q.x}
              y2={q.y}
              stroke={isVisible ? 'var(--edge)' : 'var(--edge-hidden)'}
              strokeWidth={isVisible ? WIDTH.edge : WIDTH.hidden}
              strokeDasharray={isVisible ? undefined : DASH}
              strokeLinecap="round"
            />
          );
        })}
      </g>
      {showStart &&
        start.edges.map(({ a, b }, i) => {
          const [p, q] = [place(a), place(b)];
          return (
            <line key={i} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke="var(--ink-soft)" strokeWidth={1.5} strokeDasharray="2 4" />
          );
        })}
      <g className="arrows">
        {ARROWS.map(({ name, color }, j) => {
          const to = place(toScene(column(matrix, j as 0 | 1 | 2)));
          const arrow = head(origin, to);
          const label = beyond(origin, to, 16);
          return (
            <g key={name} style={{ color }}>
              <line x1={origin.x} y1={origin.y} x2={to.x} y2={to.y} stroke="currentColor" strokeWidth={ARROW_WIDTH} strokeLinecap="round" />
              {arrow && <polygon points={arrow} fill="currentColor" />}
              <text x={label.x} y={label.y} className="arrow-name" fill="currentColor">
                {name}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
