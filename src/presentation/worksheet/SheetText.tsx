import type { SVGProps } from 'react';

/** SVG text with a real lowered 1 for every ₁: the font has no such sign. */
export function SheetText({ children, ...rest }: Omit<SVGProps<SVGTextElement>, 'children'> & { children: string }) {
  return (
    <text {...rest}>
      {children.split('₁').map((part, i) => (
        <tspan key={i}>
          {i > 0 && (
            <tspan dy="0.28em" fontSize="0.65em">
              1
            </tspan>
          )}
          {/* An empty tspan would not move the line back up. */}
          <tspan dy={i > 0 ? '-0.182em' : 0}>{part === '' && i > 0 ? '\u200b' : part}</tspan>
        </tspan>
      ))}
    </text>
  );
}
