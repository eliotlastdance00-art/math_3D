import type { KeyboardEvent } from 'react';
import type { ScreenPoint } from '../scene/view';

interface Props {
  name: string;
  label: string;
  /** Centimetres from the vertex named in `valueText`. */
  value: number;
  max: number;
  valueText: string;
  position: ScreenPoint;
  onSlide: (direction: 1 | -1) => void;
  onHop: (direction: 1 | -1) => void;
}

export function PointHandle(props: Props) {
  const { name, label, value, max, valueText, position, onSlide, onHop } = props;

  const actions: Record<string, () => void> = {
    ArrowRight: () => onSlide(1),
    ArrowUp: () => onSlide(1),
    ArrowLeft: () => onSlide(-1),
    ArrowDown: () => onSlide(-1),
    PageUp: () => onHop(1),
    PageDown: () => onHop(-1),
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const action = actions[event.key];
    if (!action) return;
    event.preventDefault();
    event.stopPropagation();
    action();
  };

  return (
    <g
      className="point"
      transform={`translate(${position.x} ${position.y})`}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={valueText}
      onKeyDown={onKeyDown}
    >
      <circle className="reach" r="24" />
      <circle className="dot" r="10" />
      <text x="15" y="-13">
        {name}
      </text>
    </g>
  );
}
