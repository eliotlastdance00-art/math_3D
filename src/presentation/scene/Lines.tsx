import { useEffect, useMemo } from 'react';
import type { Color } from 'three';
import { LineMaterial } from 'three/examples/jsm/lines/LineMaterial.js';
import { LineSegments2 } from 'three/examples/jsm/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/examples/jsm/lines/LineSegmentsGeometry.js';
import type { Vec3 } from '../../domain/vector';

export type Segment = readonly [Vec3, Vec3];

interface Props {
  segments: readonly Segment[];
  color: Color | string;
  /** In pixels. */
  width: number;
  /** Pixels per centimetre. */
  scale: number;
  dotted?: boolean;
  /** Lines with a higher order are drawn later, over the others. */
  order?: number;
  /** Let faces in front hide the lines. Off when it is already known what is hidden. */
  behindFaces?: boolean;
}

/** Plain WebGL lines are one pixel wide; these are not. */
export function Lines(props: Props) {
  const { segments, color, width, scale, dotted = false, order = 1, behindFaces = false } = props;
  // While the solid turns, the list is new each time but rarely different.
  const key = segments.flat(2).join();
  const lines = useMemo(() => {
    if (key === '') return null;
    const geometry = new LineSegmentsGeometry();
    geometry.setPositions(key.split(',').map(Number));
    const object = new LineSegments2(
      geometry,
      new LineMaterial({
        dashed: dotted,
        depthTest: behindFaces,
        depthWrite: false,
        // Puts them after the see-through faces.
        transparent: behindFaces,
      }),
    );
    object.computeLineDistances();
    object.renderOrder = order;
    return object;
  }, [key, dotted, order, behindFaces]);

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
