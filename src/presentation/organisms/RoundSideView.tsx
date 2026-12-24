import type { RoundPlane, RoundSolid } from '../../domain/roundSolids';
import { sideView } from '../scene/roundPicture';
import type { Size } from '../scene/view';

interface Props {
  solid: RoundSolid;
  plane: RoundPlane;
  /** The part of the plane inside the solid, from the section. */
  span: readonly [number, number] | null;
  size: Size;
  label: string;
  /** Before a guess: no chord, and no γ to hold θ against. */
  hidden?: boolean;
}

/** The solid cut along its axis: the plane is a line, its tilt θ and the cone's γ are marked. */
export function RoundSideView({ solid, plane, span, size, label, hidden = false }: Props) {
  const view = sideView(solid, plane, size, span);
  return (
    <svg className="round-side" viewBox={`0 0 ${size.width} ${size.height}`} role="img" aria-label={label}>
      <path className="solid" d={view.solid.path} />
      <line className="axis" x1={view.axis.from.x} y1={view.axis.from.y} x2={view.axis.to.x} y2={view.axis.to.y} />
      <line className="plane" x1={view.plane.from.x} y1={view.plane.from.y} x2={view.plane.to.x} y2={view.plane.to.y} />
      {view.chord && !hidden && <line className="chord" x1={view.chord.from.x} y1={view.chord.from.y} x2={view.chord.to.x} y2={view.chord.to.y} />}
      {view.gamma && !hidden && (
        <g className="angle gamma">
          <path d={view.gamma.path} />
          <text x={view.gamma.label.x} y={view.gamma.label.y}>
            γ
          </text>
        </g>
      )}
      {view.tilt && (
        <g className="angle tilt">
          {view.tilt.level && (
            <line className="level" x1={view.tilt.level.from.x} y1={view.tilt.level.from.y} x2={view.tilt.level.to.x} y2={view.tilt.level.to.y} />
          )}
          <path d={view.tilt.path} />
          <text x={view.tilt.label.x} y={view.tilt.label.y}>
            θ
          </text>
        </g>
      )}
    </svg>
  );
}
