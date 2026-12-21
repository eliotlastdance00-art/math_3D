import type { SVGProps } from 'react';

/** What the font has no small signs for, and the letters drawn lowered instead. */
const LOWERED: Record<string, string> = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', 'ₙ': 'n' };

/** SVG text with a real lowered 1 for every ₁, and so on: the font has no such signs. */
export function SheetText({ children, ...rest }: Omit<SVGProps<SVGTextElement>, 'children'> & { children: string }) {
  // Texts and the signs between them, in turn.
  const parts = children.split(/([₀₁₂₃₄₅ₙ])/);
  return (
    <text {...rest}>
      {parts.map((part, i) =>
        i % 2 === 1 ? (
          <tspan key={i} dy="0.28em" fontSize="0.65em">
            {LOWERED[part]}
          </tspan>
        ) : (
          // An empty tspan would not move the line back up.
          <tspan key={i} dy={i > 0 ? '-0.182em' : 0}>
            {part === '' && i > 0 ? '\u200b' : part}
          </tspan>
        ),
      )}
    </text>
  );
}
