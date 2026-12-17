import { Canvas } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import { Color } from 'three';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import { at } from '../../domain/at';
import type { Edge, Solid } from '../../domain/solids';
import { dot, unit, type Vec3 } from '../../domain/vector';
import { floorShadow } from './floorShadow';
import { useTokenColors, type SceneColors } from './useTokenColors';
import { isEdgeVisible, turn, type View } from './view';

interface Props {
  solid: Solid;
  view: View;
  /** Pixels per centimetre, shared with the layer that draws the points. */
  scale: number;
}

/** The light stays with the viewer: from the upper left. */
const LIGHT = unit([-0.45, 0.75, 0.5]);

export default function SolidScene({ solid, view, scale }: Props) {
  const colors = useTokenColors();
  const visible = solid.edges.filter((edge) => isEdgeVisible(solid, edge, view));
  const hidden = solid.edges.filter((edge) => !visible.includes(edge));
  const shadow = useMemo(() => floorShadow(solid), [solid]);
  return (
    <Canvas
      orthographic
      flat
      frameloop="demand"
      dpr={[1, 2]}
      camera={{ position: [0, 0, 2000], near: 1, far: 4000 }}
      aria-hidden
    >
      <group scale={scale} rotation={[view.pitch, view.yaw, 0]}>
        <Polygon points={shadow} color={colors.shade} />
        {solid.faces.map((face, f) => (
          <Polygon
            key={f}
            points={face.map((v) => at(solid.vertices, v))}
            color={faceColor(at(solid.faceNormals, f), view, colors)}
          />
        ))}
        <Edges solid={solid} edges={hidden} color={colors.hidden} width={2} scale={scale} dotted />
        <Edges solid={solid} edges={visible} color={colors.edge} width={2.5} scale={scale} />
      </group>
    </Canvas>
  );
}

function faceColor(normal: Vec3, view: View, { low, high }: SceneColors): Color {
  return new Color(low).lerp(new Color(high), Math.max(0, dot(turn(normal, view), LIGHT)));
}

/** A flat convex polygon, seen from the side where its corners run anticlockwise. */
function Polygon({ points, color }: { points: readonly Vec3[]; color: Color | string }) {
  const positions = useMemo(() => {
    const triangles = points.slice(1, -1).flatMap((p, i) => [at(points, 0), p, at(points, i + 2)]);
    return new Float32Array(triangles.flat());
  }, [points]);
  return (
    <mesh>
      <bufferGeometry>
        {/* Keyed: a WebGL buffer cannot change its length. */}
        <bufferAttribute key={positions.length} attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <meshBasicMaterial color={color} />
    </mesh>
  );
}

interface EdgesProps {
  solid: Solid;
  edges: readonly Edge[];
  color: string;
  /** In pixels. */
  width: number;
  scale: number;
  dotted?: boolean;
}

/**
 * Plain WebGL lines are one pixel wide; these are not.
 * They ignore depth: which edges are hidden is already known exactly.
 */
function Edges({ solid, edges, color, width, scale, dotted = false }: EdgesProps) {
  // While the solid turns, the list is new each time but rarely different.
  const key = edges.map((edge) => `${edge.a}-${edge.b}`).join();
  const lines = useMemo(() => {
    const ends = key === '' ? [] : key.split(',').flatMap((pair) => pair.split('-').map(Number));
    if (ends.length === 0) return null;
    const geometry = new LineSegmentsGeometry();
    geometry.setPositions(ends.flatMap((vertex) => [...at(solid.vertices, vertex)]));
    const object = new LineSegments2(
      geometry,
      new LineMaterial({ dashed: dotted, depthTest: false, depthWrite: false }),
    );
    object.computeLineDistances();
    object.renderOrder = 1;
    return object;
  }, [solid, key, dotted]);

  useEffect(
    () => () => {
      lines?.geometry.dispose();
      lines?.material.dispose();
    },
    [lines],
  );

  if (!lines) return null;
  const dash = 5 / scale;
  return (
    <primitive
      object={lines}
      material-color={color}
      material-linewidth={width}
      material-dashSize={dash}
      material-gapSize={dash}
    />
  );
}
