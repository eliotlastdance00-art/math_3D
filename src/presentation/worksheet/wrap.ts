const HELD = '\u00a0';

/** A small ₁ or ₙ takes hardly any room. */
const roomOf = (line: string) => line.replace(/[₀₁₂₃₄₅ₙ]/g, '').length;

/**
 * Breaks a sentence into lines of at most `most` characters, between words.
 * Formulas with their units, like "AB = 8 sm", stay in one piece.
 */
export function wrap(text: string, most: number): string[] {
  const held = text.replace(/ ([=≈]) /g, `${HELD}$1${HELD}`).replace(/(\d) (?=\p{L}{2}\b|\p{L}{2}[.,²])/gu, `$1${HELD}`);
  const lines: string[] = [];
  let line = '';
  for (const word of held.split(' ')) {
    const longer = line === '' ? word : `${line} ${word}`;
    if (roomOf(longer) > most && line !== '') {
      lines.push(line);
      line = word;
    } else line = longer;
  }
  return line === '' ? lines : [...lines, line];
}
