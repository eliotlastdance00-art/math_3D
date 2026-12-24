import type { RoundPlane, RoundSection, RoundSolid } from '../../domain/roundSolids';
import type { Vec3 } from '../../domain/vector';
import { roundScenePicture, sceneRadius } from './roundScenePicture';
import { toScreen, type Size, type View } from './view';

interface Props {
  solid: RoundSolid;
  plane: RoundPlane;
  section: RoundSection;
  view: View;
  size: Size;
  /** Before a guess: the solid whole, without its cut. */
  hidden?: boolean;
}

/** See-through, as the ghost of the removed piece in Funksiýa. */
const GHOST = 0.14;
const PANE = 0.16;

/** The solid in 3D: the piece beyond the plane solid with its cut in red, the piece in front a ghost. */
export function RoundScene({ solid, plane, section, view, size, hidden = false }: Props) {
  const scale = (Math.min(size.width, size.height) * 0.42) / sceneRadius(solid);
  const xy = (points: readonly Vec3[]) =>
    points
      .map((p) => toScreen(p, view, scale, size))
      .map(({ x, y }) => `${x.toFixed(1)},${y.toFixed(1)}`)
      .join(' ');
  return (
    <svg className="round-scene" width={size.width} height={size.height} aria-hidden="true">
      {roundScenePicture(solid, plane, section, view, hidden).map((mark, i) => {
        if (mark.kind === 'pane') return <polygon key={i} className="pane" points={xy(mark.points)} fillOpacity={PANE} />;
        if (mark.kind === 'cut') return <polygon key={i} className="cut" points={xy(mark.points)} />;
        const fill = `color-mix(in srgb-linear, var(--solid-high) ${(mark.light * 100).toFixed(0)}%, var(--solid-low))`;
        return (
          <polygon
            key={i}
            className={mark.kind}
            points={xy(mark.points)}
            fill={fill}
            stroke={`color-mix(in srgb-linear, ${fill} 80%, var(--edge))`}
            fillOpacity={mark.kind === 'removed' ? GHOST : 1}
            strokeOpacity={mark.kind === 'removed' ? GHOST : 1}
          />
        );
      })}
    </svg>
  );
}
