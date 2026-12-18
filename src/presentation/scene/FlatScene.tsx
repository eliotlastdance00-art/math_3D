import type { Pieces } from '../../application/cutting';
import { at } from '../../domain/at';
import type { Piece } from '../../domain/pieces';
import type { Solid } from '../../domain/solids';
import { add, scale as times, type Vec3 } from '../../domain/vector';
import { floorShadow } from './floorShadow';
import { DASH, FULL_GAP, lightOn, loop, outlines, removedOpacity, WIDTH, type Segment } from './look';
import { isEdgeVisible, isFaceVisible, toScreen, turn, type Size, type View } from './view';

interface Props {
  solid: Solid;
  pieces: Pieces | null;
  gap: number;
  view: View;
  scale: number;
  size: Size;
}

/**
 * The same picture as `SolidScene`, in SVG: shown while three.js is on its way, and
 * for good where WebGL does not work. The solids and their pieces are convex, so it
 * is enough to draw the faces that look at the viewer, the farther piece first.
 */
export function FlatScene({ solid, pieces, gap, view, scale, size }: Props) {
  const place = (p: Vec3) => toScreen(p, view, scale, size);
  const outline = (points: readonly Vec3[]) =>
    points.map(place).map(({ x, y }) => `${x},${y}`).join(' ');
  const looksAtViewer = (normal: Vec3) => turn(normal, view)[2] > 0;
  const fill = (normal: Vec3) =>
    `color-mix(in srgb-linear, var(--solid-high) ${lightOn(normal, view) * 100}%, var(--solid-low))`;
  const strokes = (segments: readonly Segment[], color: string, width: number, dotted = false) =>
    segments.map(([from, to], i) => {
      const [a, b] = [place(from), place(to)];
      return (
        <line
          key={i}
          x1={a.x}
          y1={a.y}
          x2={b.x}
          y2={b.y}
          stroke={color}
          strokeWidth={width}
          strokeDasharray={dotted ? DASH : undefined}
        />
      );
    });

  const whole = () => {
    const edges = (visible: boolean) =>
      solid.edges
        .filter((edge) => isEdgeVisible(solid, edge, view) === visible)
        .map(({ a, b }): Segment => [at(solid.vertices, a), at(solid.vertices, b)]);
    const sides = (visible: boolean) =>
      loop(pieces?.section.polygon ?? []).filter(
        (_, i) =>
          at(pieces?.section.faces ?? [], i).some((face) => isFaceVisible(solid, face, view)) === visible,
      );
    return (
      <>
        {solid.faces.map(
          (face, f) =>
            isFaceVisible(solid, f, view) && (
              <polygon
                key={f}
                points={outline(face.map((v) => at(solid.vertices, v)))}
                fill={fill(at(solid.faceNormals, f))}
              />
            ),
        )}
        {strokes(edges(false), 'var(--edge-hidden)', WIDTH.hidden, true)}
        {strokes(edges(true), 'var(--edge)', WIDTH.edge)}
        {strokes(sides(false), 'var(--cut)', WIDTH.cut, true)}
        {strokes(sides(true), 'var(--cut)', WIDTH.cut)}
      </>
    );
  };

  const faces = (piece: Piece) =>
    piece.faces.map(
      ({ points, normal, isCut }, i) =>
        looksAtViewer(normal) && (
          <polygon key={i} points={outline(points)} fill={isCut ? 'var(--cut)' : fill(normal)} />
        ),
    );
  const kept = ({ kept: piece }: Pieces) => (
    <g key="kept">
      {faces(piece)}
      {strokes(outlines(piece, view), 'var(--edge)', WIDTH.edge)}
    </g>
  );
  const removed = ({ removed: piece, facing }: Pieces) => {
    const away = times(facing, gap * FULL_GAP * solid.radius);
    const moved: Piece = {
      ...piece,
      faces: piece.faces
        .filter(({ isCut }) => !isCut)
        .map((face) => ({ ...face, points: face.points.map((p) => add(p, away)) })),
    };
    const color = `color-mix(in srgb-linear, var(--solid-low) ${gap * 100}%, var(--edge))`;
    return (
      <g key="removed">
        <g opacity={removedOpacity(gap)}>{faces(moved)}</g>
        {strokes(outlines(moved, view), color, WIDTH.hidden)}
      </g>
    );
  };

  return (
    <svg className="flat-scene" strokeLinecap="round" aria-hidden>
      {looksAtViewer([0, 1, 0]) && <polygon points={outline(floorShadow(solid))} fill="var(--shade)" />}
      {pieces && gap > 0
        ? looksAtViewer(pieces.facing)
          ? [kept(pieces), removed(pieces)]
          : [removed(pieces), kept(pieces)]
        : whole()}
    </svg>
  );
}
