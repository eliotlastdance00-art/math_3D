import { column, IDENTITY, type Matrix3 } from '../../domain/matrix';
import { scale as times, type Vec3 } from '../../domain/vector';
import { beyond, head, xy } from '../scene/arrowHead';
import { cubeAfter, scaleFor, toScene, type CubeEdge, type Frame } from '../scene/matrixPicture';
import { toScreen, type View } from '../scene/view';
import { INK, SIZE } from './paper';

interface Props {
  matrix: Matrix3;
  frame: Frame;
  view: View;
  /** The task shows the first cube; the answer shows where the matrix takes it. */
  isAnswer: boolean;
}

const BOX = { width: SIZE, height: SIZE };
const AXES = ['x', 'y', 'z'] as const;
const BASES = ['i', 'j', 'k'] as const;
const GREY = '#6b6b6b';
/** Plain paper colours: `savePicture` cannot read the screen's CSS variables. */
const FACE = { outside: '#e9e9e9', inside: '#b9b9b9', flat: '#d6d6d6' };

/**
 * The matrix picture in black on white, as in a textbook: the axes, a cube with what is
 * behind dashed, and the arrows i, j, k. Same frame as the screen, so the new cube a student
 * draws on the task lands where the answer shows it.
 */
export function MatrixDrawing({ matrix, frame, view, isAnswer }: Props) {
  const place = (p: Vec3) => toScreen(p, view, scaleFor(frame, BOX), BOX);
  const origin = place([0, 0, 0]);
  const shown = isAnswer ? matrix : IDENTITY;
  const cube = cubeAfter(shown, view);
  const faceFill = cube.isFlat ? FACE.flat : cube.showsInside ? FACE.inside : FACE.outside;

  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {AXES.map((name, i) => {
        const direction = toScene(column(IDENTITY, i as 0 | 1 | 2));
        const [from, to] = [place(times(direction, -frame.axis)), place(times(direction, frame.axis))];
        const arrow = head(origin, to, 10);
        const label = beyond(origin, to, 13);
        return (
          <g key={name}>
            <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke={GREY} strokeWidth="1.2" />
            {arrow && <polygon points={arrow} fill={GREY} stroke="none" />}
            <Letter at={label} size={16} weight={400} color={GREY}>
              {name}
            </Letter>
          </g>
        );
      })}
      {cube.faces
        .filter((face) => cube.isFlat || face.isFront)
        .map(({ points }, i) => (
          <polygon key={i} points={points.map(place).map(xy).join(' ')} fill={faceFill} stroke="none" />
        ))}
      <Edges edges={cube.edges} place={place} />
      {/* On the answer the first cube stays as a dotted outline, to compare with. */}
      {isAnswer &&
        cubeAfter(IDENTITY, view).edges.map(({ a, b }, i) => {
          const [p, q] = [place(a), place(b)];
          return (
            <line key={i} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={GREY} strokeWidth="1.4" strokeDasharray="2 4" />
          );
        })}
      {BASES.map((name, j) => {
        const to = place(toScene(column(shown, j as 0 | 1 | 2)));
        const arrow = head(origin, to, 12);
        return (
          <g key={name}>
            <line x1={origin.x} y1={origin.y} x2={to.x} y2={to.y} stroke={INK} strokeWidth="3" />
            {arrow && <polygon points={arrow} fill={INK} stroke="none" />}
            <Letter at={beyond(origin, to, 15)} size={19} weight={700} color={INK}>
              {name}
            </Letter>
          </g>
        );
      })}
    </g>
  );
}

function Edges({ edges, place }: { edges: readonly CubeEdge[]; place: (p: Vec3) => { x: number; y: number } }) {
  return edges.map(({ a, b, isVisible }, i) => {
    const [p, q] = [place(a), place(b)];
    return (
      <line
        key={i}
        x1={p.x}
        y1={p.y}
        x2={q.x}
        y2={q.y}
        stroke={INK}
        strokeWidth={isVisible ? 1.8 : 1.4}
        strokeDasharray={isVisible ? undefined : '7 7'}
      />
    );
  });
}

interface LetterProps {
  at: { x: number; y: number };
  size: number;
  weight: number;
  color: string;
  children: string;
}

/** A letter with a white edge, so it reads over the lines it lies on. */
function Letter({ at, size, weight, color, children }: LetterProps) {
  return (
    <text
      x={at.x}
      y={at.y + size * 0.35}
      textAnchor="middle"
      fontSize={size}
      fontWeight={weight}
      fill={color}
      stroke="#ffffff"
      strokeWidth="4"
      paintOrder="stroke"
    >
      {children}
    </text>
  );
}
