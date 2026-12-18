import { Canvas } from '@react-three/fiber';
import { useMemo } from 'react';
import { Color } from 'three';
import type { Pieces } from '../../application/cutting';
import { at } from '../../domain/at';
import type { Piece } from '../../domain/pieces';
import type { Section } from '../../domain/section';
import type { Solid } from '../../domain/solids';
import { scale as times, type Vec3 } from '../../domain/vector';
import { floorShadow } from './floorShadow';
import { Lines } from './Lines';
import { FULL_GAP, lightOn, loop, outlines, removedOpacity, WIDTH, type Segment } from './look';
import { Polygon } from './Polygon';
import { useTokenColors, type SceneColors } from './useTokenColors';
import { isEdgeVisible, isFaceVisible, type View } from './view';

interface Props {
  solid: Solid;
  /** `null` until the solid is cut. */
  pieces: Pieces | null;
  /** How far the pieces are apart, from 0 to 1. */
  gap: number;
  view: View;
  /** Pixels per centimetre, shared with the layer that draws the points. */
  scale: number;
  /** Called once, when the first picture is on the canvas. */
  onDrawn: () => void;
}

/** What the parts of the drawing have in common. */
interface Look {
  view: View;
  scale: number;
  colors: SceneColors;
}

export default function SolidScene({ solid, pieces, gap, view, scale, onDrawn }: Props) {
  const colors = useTokenColors();
  const shadow = useMemo(() => floorShadow(solid), [solid]);
  const look = { view, scale, colors };
  return (
    <Canvas
      orthographic
      flat
      frameloop="demand"
      dpr={[1, 2]}
      camera={{ position: [0, 0, 2000], near: 1, far: 4000 }}
      // Created, then drawn in the next frame, then certainly on the screen.
      onCreated={() => requestAnimationFrame(() => requestAnimationFrame(onDrawn))}
      aria-hidden
    >
      <group scale={scale} rotation={[view.pitch, view.yaw, 0]}>
        <Polygon points={shadow} color={colors.shade} />
        {pieces && gap > 0 ? (
          <>
            <KeptPiece piece={pieces.kept} {...look} />
            <group position={[...times(pieces.facing, gap * FULL_GAP * solid.radius)]}>
              <RemovedPiece piece={pieces.removed} gap={gap} {...look} />
            </group>
          </>
        ) : (
          <>
            <WholeSolid solid={solid} {...look} />
            {pieces && <SectionOutline solid={solid} section={pieces.section} {...look} />}
          </>
        )}
      </group>
    </Canvas>
  );
}

function WholeSolid({ solid, view, scale, colors }: Look & { solid: Solid }) {
  const edges = (visible: boolean) =>
    solid.edges
      .filter((edge) => isEdgeVisible(solid, edge, view) === visible)
      .map(({ a, b }): Segment => [at(solid.vertices, a), at(solid.vertices, b)]);
  const faces = useMemo(
    () => solid.faces.map((face) => face.map((v) => at(solid.vertices, v))),
    [solid],
  );
  return (
    <>
      {faces.map((points, f) => (
        <Polygon key={f} points={points} color={faceColor(at(solid.faceNormals, f), view, colors)} />
      ))}
      <Lines segments={edges(false)} color={colors.hidden} width={WIDTH.hidden} scale={scale} dotted />
      <Lines segments={edges(true)} color={colors.edge} width={WIDTH.edge} scale={scale} />
    </>
  );
}

/** As in a textbook: a full line on the faces in front, dotted on those behind. */
function SectionOutline({ solid, section, view, scale, colors }: Look & { solid: Solid; section: Section }) {
  const sides = (visible: boolean) =>
    loop(section.polygon).filter(
      (_, i) => at(section.faces, i).some((face) => isFaceVisible(solid, face, view)) === visible,
    );
  return (
    <>
      <Lines segments={sides(false)} color={colors.cut} width={WIDTH.cut} scale={scale} order={2} dotted />
      <Lines segments={sides(true)} color={colors.cut} width={WIDTH.cut} scale={scale} order={2} />
    </>
  );
}

function KeptPiece({ piece, view, scale, colors }: Look & { piece: Piece }) {
  return (
    <>
      {piece.faces.map(({ points, normal, isCut }, i) => (
        <Polygon key={i} points={points} color={isCut ? colors.cut : faceColor(normal, view, colors)} />
      ))}
      <Lines segments={outlines(piece, view)} color={colors.edge} width={WIDTH.edge} scale={scale} />
    </>
  );
}

/** Solid at first, then fading while it moves away. */
function RemovedPiece({ piece, gap, view, scale, colors }: Look & { piece: Piece; gap: number }) {
  const opacity = removedOpacity(gap);
  const line = new Color(colors.edge).lerp(new Color(colors.low), gap);
  return (
    <>
      {piece.faces.map(({ points, normal, isCut }, i) =>
        isCut ? null : (
          <Polygon key={i} points={points} color={faceColor(normal, view, colors)} opacity={opacity} />
        ),
      )}
      <Lines segments={outlines(piece, view)} color={line} width={WIDTH.hidden} scale={scale} order={2} behindFaces />
    </>
  );
}

function faceColor(normal: Vec3, view: View, { low, high }: SceneColors): Color {
  return new Color(low).lerp(new Color(high), lightOn(normal, view));
}
