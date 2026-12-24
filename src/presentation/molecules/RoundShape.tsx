import type { PlanePoint } from '../../domain/roundSolids';
import { layoutShape } from '../scene/trueShape';

const BOX = { width: 340, height: 200 };

interface Props {
  label: string;
  /** In plane coordinates, cm. */
  outline: readonly PlanePoint[];
}

/** The section as it really is, seen straight on. Nothing is drawn for a point or a line. */
export function RoundShape({ label, outline }: Props) {
  const { corners } = layoutShape(
    outline.map(({ s, t }) => ({ x: s, y: -t })),
    BOX,
  );
  return (
    <svg className="true-shape round-shape" viewBox={`0 0 ${BOX.width} ${BOX.height}`} role="img" aria-label={label}>
      <polygon points={corners.map((p) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ')} />
    </svg>
  );
}
