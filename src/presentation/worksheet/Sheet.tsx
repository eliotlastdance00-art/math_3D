import type { ReactNode, Ref } from 'react';
import { FONT_SIZE } from './labelPlaces';
import { INK, SHEET, SIZE } from './paper';
import { SheetText } from './SheetText';
import { wrap } from './wrap';

/** Letters in a line beside the drawing. */
const LINE_LENGTH = 35;
const LINE_HEIGHT = 27;
export const COLUMN = SIZE + 26;

interface Props {
  ref: Ref<SVGSVGElement>;
  title: string;
  /** Beside the drawing; each sentence starts on a new line. */
  sentences: readonly string[];
  /** Gets the height where the sentences end. */
  children: (bottom: number) => ReactNode;
}

/**
 * One sheet is one drawing: what is printed and what is saved cannot differ.
 * `savePicture` knows rect, polygon, line, circle and text; teach it before using others.
 */
export function Sheet({ ref, title, sentences, children }: Props) {
  const lines = sentences.flatMap((sentence) =>
    wrap(sentence, LINE_LENGTH).map((text, i) => ({ text, isFirst: i === 0 })),
  );
  let y = 64;
  return (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${SHEET.width} ${SHEET.height}`}
      fontFamily="Geologica, system-ui, sans-serif"
      // Otherwise letters snap to the screen's pixels and move as the sheet changes size.
      textRendering="geometricPrecision"
      fill={INK}
      role="img"
      aria-label={[title, ...sentences].join(' ')}
    >
      <rect width={SHEET.width} height={SHEET.height} fill="#ffffff" />
      <text x="24" y="92" fontSize="30" fontWeight="700">
        {title}
      </text>
      {lines.map(({ text, isFirst }, i) => {
        y += LINE_HEIGHT + (isFirst ? 8 : 0);
        return (
          <SheetText key={i} x={COLUMN} y={y} fontSize={FONT_SIZE - 1}>
            {text}
          </SheetText>
        );
      })}
      {children(y)}
    </svg>
  );
}
