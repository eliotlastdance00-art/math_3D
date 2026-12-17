import { useMemo } from 'react';
import type { Color } from 'three';
import { at } from '../../domain/at';
import type { Vec3 } from '../../domain/vector';

interface Props {
  points: readonly Vec3[];
  color: Color | string;
  opacity?: number;
}

/** A flat convex polygon, seen from the side where its corners run anticlockwise. */
export function Polygon({ points, color, opacity = 1 }: Props) {
  const positions = useMemo(() => {
    const triangles = points.slice(1, -1).flatMap((p, i) => [at(points, 0), p, at(points, i + 2)]);
    return new Float32Array(triangles.flat());
  }, [points]);
  const isSolid = opacity === 1;
  return (
    <mesh>
      <bufferGeometry>
        {/* Keyed: a WebGL buffer cannot change its length. */}
        <bufferAttribute key={positions.length} attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      {/* Keyed: a material cannot become transparent once it is compiled. */}
      <meshBasicMaterial
        key={String(isSolid)}
        color={color}
        opacity={opacity}
        transparent={!isSolid}
        depthWrite={isSolid}
      />
    </mesh>
  );
}
