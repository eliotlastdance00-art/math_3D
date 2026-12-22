import type { Language } from '../src/request';

/**
 * What a machine can check in a tutor reply. They are flags for the person who grades the
 * comparison, not grades: whether the Turkmen reads well and the maths is right is theirs to say.
 */
export interface ReplyChecks {
  /** Latin-alphabet Turkmen: at least one of its own letters and no Cyrillic. Null for other languages. */
  turkmen: boolean | null;
  words: number;
  /** LaTeX or Markdown, which the page would show as raw symbols. */
  markup: boolean;
}

const TURKMEN_LETTERS = /[äňöüşýžç]/i;
const CYRILLIC = /[\u0400-\u04FF]/;
const MARKUP = [/\\[a-zA-Z]+/, /\$[^$\n]+\$/, /\*\*|__|`/, /^\s*#{1,6}\s/m];

export function checkReply(text: string, language: Language): ReplyChecks {
  return {
    turkmen: language === 'tk' ? TURKMEN_LETTERS.test(text) && !CYRILLIC.test(text) : null,
    words: text.split(/\s+/).filter(Boolean).length,
    markup: MARKUP.some((pattern) => pattern.test(text)),
  };
}

/** Answers any reply may say in passing ("Hawa, başlalyň"), so finding them proves nothing. */
const YES_NO = new Set(['hawa', 'ýok', 'да', 'нет', 'yes', 'no']);

/**
 * Whether the reply names the right answer, which it must not do before the guess; null when
 * that cannot be told. A Turkmen ending can change a word's last letter (bäşburçluk, bäşburçlugy),
 * so a word is matched without it.
 */
export function leaksAnswer(text: string, answer: string): boolean | null {
  const wanted = answer.trim().toLowerCase();
  if (YES_NO.has(wanted)) return null;
  const stem = /^\p{L}{5,}$/u.test(wanted) ? wanted.slice(0, -1) : wanted;
  return text.toLowerCase().includes(stem);
}
