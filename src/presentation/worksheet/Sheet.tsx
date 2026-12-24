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
  /** Room among the sentences for something drawn, such as a matrix. */
  room?: Room;
  /** Gets the height where the sentences end. */
  children: (bottom: number) => ReactNode;
}

interface Room {
  /** How many sentences come before it. */
  after: number;
  height: number;
  /** Read out in its place. */
  label: string;
  draw: (top: number) => ReactNode;
}

/**
 * One sheet is one drawing: what is printed and what is saved cannot differ.
 * `savePicture` knows rect, polygon, line, circle, path and text; teach it before using others.
 */
export function Sheet({ ref, title, sentences, room, children }: Props) {
  const read = room ? [...sentences.slice(0, room.after), room.label, ...sentences.slice(room.after)] : sentences;
  // Where each line goes, and where the room starts, from the top down.
  let y = 64;
  let roomTop: number | null = null;
  const makeRoom = (index: number) => {
    if (!room || roomTop !== null || index < room.after) return;
    roomTop = y + 8;
    y += room.height;
  };
  const lines = sentences.flatMap((sentence, index) =>
    wrap(sentence, LINE_LENGTH).map((text, i) => {
      makeRoom(index);
      y += LINE_HEIGHT + (i === 0 ? 8 : 0);
      return { text, y };
    }),
  );
  makeRoom(sentences.length);
  const top: number | null = roomTop;
  return (
    <svg
      ref={ref}
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${SHEET.width} ${SHEET.height}`}
      fontFamily="Geologica, system-ui, sans-serif"
      // Otherwise letters snap to the screen's pixels and move as the sheet changes size.
      textRendering="geometricPrecision"
      // savePicture paints letter by letter: "fi" must be two letters on the page as well.
      style={{ fontVariantLigatures: 'none' }}
      fill={INK}
      role="img"
      aria-label={[title, ...read].join(' ').replaceAll('\u00a0', ' ')}
    >
      <rect width={SHEET.width} height={SHEET.height} fill="#ffffff" />
      <text x="24" y="92" fontSize="30" fontWeight="700">
        {title}
      </text>
      {lines.map(({ text, y: at }, i) => (
        <SheetText key={i} x={COLUMN} y={at} fontSize={FONT_SIZE - 1}>
          {text}
        </SheetText>
      ))}
      {room && top !== null && room.draw(top)}
      {children(y)}
    </svg>
  );
}
