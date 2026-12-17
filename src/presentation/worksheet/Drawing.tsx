import type { Points } from '../../application/points';
import { at } from '../../domain/at';
import { pointAt, type Section } from '../../domain/section';
import type { Solid } from '../../domain/solids';
import type { Vec3 } from '../../domain/vector';
import { isEdgeVisible, isFaceVisible, toScreen, type View } from '../scene/view';
import { DOT, FONT_SIZE, placeLabels, type Line } from './labelPlaces';
import { INK, scaleOnPaper, SIZE } from './paper';
import { SheetText } from './SheetText';

interface Props {
  solid: Solid;
  points: Points;
  view: View;
  /** Only on the answer. */
  section?: Section;
}

/** The solid in black on white, as in a textbook: what is behind is dashed. */
export function Drawing({ solid, points, view, section }: Props) {
  const onPaper = (p: Vec3) =>
    toScreen(p, view, scaleOnPaper(solid), { width: SIZE, height: SIZE });
  const corners = solid.vertices.map(onPaper);
  const dots = points.map((p) => onPaper(pointAt(solid, p)));
  const edges = solid.edges.map((edge) => ({
    line: [at(corners, edge.a), at(corners, edge.b)] as Line,
    isVisible: isEdgeVisible(solid, edge, view),
  }));

  const cutCorners = section?.polygon.map(onPaper) ?? [];
  const sides = cutCorners.map((p, i) => ({
    line: [p, at(cutCorners, (i + 1) % cutCorners.length)] as Line,
    isVisible: at(section?.faces ?? [], i).some((face) => isFaceVisible(solid, face, view)),
  }));

  // P, Q, R come first: their letters matter most and get the best places.
  const labels = placeLabels(
    [
      ...dots.map((anchor, i) => ({ text: at(['P', 'Q', 'R'], i), anchor })),
      ...corners.map((anchor, i) => ({ text: at(solid.labels, i), anchor })),
    ],
    dots,
    [...edges, ...sides].map(({ line }) => line),
    SIZE,
  );

  return (
    <g stroke={INK} strokeLinecap="round" strokeLinejoin="round">
      {section && (
        <polygon points={cutCorners.map((p) => `${p.x},${p.y}`).join(' ')} fill="#d9d9d9" stroke="none" />
      )}
      <Strokes lines={edges} width={1.8} />
      <Strokes lines={sides} width={3.6} />
      {dots.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={DOT} fill={INK} stroke="#ffffff" strokeWidth="1.5" />
      ))}
      {labels.map(({ text, at: place }) => (
        <SheetText
          key={text}
          x={place.x}
          y={place.y + FONT_SIZE * 0.35}
          textAnchor="middle"
          fontSize={FONT_SIZE}
          fontWeight={'PQR'.includes(text) ? 700 : 400}
          fill={INK}
          stroke="#ffffff"
          strokeWidth="4"
          paintOrder="stroke"
        >
          {text}
        </SheetText>
      ))}
    </g>
  );
}

function Strokes({ lines, width }: { lines: readonly { line: Line; isVisible: boolean }[]; width: number }) {
  return lines.map(({ line: [a, b], isVisible }, i) => (
    <line
      key={i}
      x1={a.x}
      y1={a.y}
      x2={b.x}
      y2={b.y}
      strokeWidth={isVisible ? width : width * 0.8}
      strokeDasharray={isVisible ? undefined : '7 7'}
    />
  ));
}
