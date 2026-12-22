import { cubePicture, type Corner } from '../scene/cubePicture';

interface Props {
  cut: readonly Corner[];
  size: number;
  className?: string;
}

/** A unit cube with a cut through it, as a still picture: the cut is drawn over the glassy faces, as books draw it. */
export function CubeCut({ cut, size, className }: Props) {
  const picture = cubePicture(cut, size, size * 0.06);
  const line = (edge: (typeof picture.edges)[number], i: number) => (
    <line key={i} x1={edge.from[0]} y1={edge.from[1]} x2={edge.to[0]} y2={edge.to[1]} />
  );
  return (
    <svg className={`cube-cut ${className ?? ''}`} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
      <g className="hidden-edges">{picture.edges.filter((edge) => !edge.front).map(line)}</g>
      {picture.faces.map((points) => (
        <polygon key={points} className="face" points={points} />
      ))}
      <polygon className="cut" points={picture.cut} />
      <g className="edges">{picture.edges.filter((edge) => edge.front).map(line)}</g>
    </svg>
  );
}
