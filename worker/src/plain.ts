/**
 * The tutor's reply as the page shows it: plain text with Unicode maths. The rules ask the model for
 * that, but models still write some LaTeX or Markdown now and then (2 of Gemma 4's 25 replies in the
 * comparison), which the page would show as raw symbols.
 */

const SUB: Record<string, string> = {
  '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉',
  '+': '₊', '-': '₋', '=': '₌', '(': '₍', ')': '₎',
  a: 'ₐ', e: 'ₑ', h: 'ₕ', i: 'ᵢ', j: 'ⱼ', k: 'ₖ', l: 'ₗ', m: 'ₘ', n: 'ₙ', o: 'ₒ', p: 'ₚ', r: 'ᵣ', s: 'ₛ', t: 'ₜ', u: 'ᵤ', v: 'ᵥ', x: 'ₓ',
};
const SUP: Record<string, string> = {
  '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
  '+': '⁺', '-': '⁻', '=': '⁼', '(': '⁽', ')': '⁾', n: 'ⁿ', i: 'ⁱ',
};
const SYMBOLS: Record<string, string> = {
  cdot: '·', times: '×', div: '÷', pm: '±', le: '≤', leq: '≤', ge: '≥', geq: '≥', ne: '≠', neq: '≠',
  approx: '≈', infty: '∞', to: '→', rightarrow: '→', Rightarrow: '⇒', in: '∈', cdots: '⋯', ldots: '…', dots: '…',
  varepsilon: 'ε', epsilon: 'ε', delta: 'δ', Delta: 'Δ', alpha: 'α', beta: 'β', pi: 'π', lambda: 'λ', partial: '∂',
};

/** In Unicode when every character has a small form; otherwise with the mark and brackets kept. */
function script(mark: string, body: string): string {
  const table = mark === '_' ? SUB : SUP;
  const chars = [...body.replace(/\s+/g, '')];
  if (chars.length && chars.every((char) => char in table)) return chars.map((char) => table[char]).join('');
  return chars.length === 1 ? mark + body : `${mark}(${body})`;
}

/** A fraction's part needs brackets after a slash unless it is one number or one name. */
const part = (text: string) => (/^[\p{L}\p{N}\u00B2\u00B3\u00B9\u2070-\u209F.]+$/u.test(text.trim()) ? text.trim() : `(${text.trim()})`);

export function plainText(text: string): string {
  let out = text
    .replace(/\*\*(.+?)\*\*|__(.+?)__/g, (_, a: string | undefined, b: string | undefined) => a ?? b ?? '')
    // A reply cut off by the token limit can leave one unclosed.
    .replace(/\*\*/g, '')
    .replace(/^[ \t]*#{1,6}[ \t]+/gm, '')
    .replace(/`/g, '')
    .replace(/\\\(|\\\)|\\\[|\\\]|\$\$/g, '')
    .replace(/\$([^$\n]+)\$/g, '$1')
    .replace(/\\(?:text|mathrm|mathbf|operatorname)\{([^{}]*)\}/g, '$1')
    .replace(/\\(?:left|right)\b/g, '')
    .replace(/\\(?:quad|qquad|[;,:])/g, ' ')
    .replace(/\\!/g, '')
    .replace(/\\([a-zA-Z]+)\b ?/g, (whole, name: string) => (name in SYMBOLS ? SYMBOLS[name]! + (whole.endsWith(' ') ? ' ' : '') : whole))
    .replace(/([_^])\{([^{}]*)\}/g, (_, mark: string, body: string) => script(mark, body))
    .replace(/([_^])([\p{L}\p{N}])/gu, (_, mark: string, body: string) => script(mark, body));
  // Innermost first, so a fraction or root inside another one is done before it.
  for (let before = ''; before !== out; ) {
    before = out;
    out = out
      .replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, top: string, bottom: string) => `${part(top)}/${part(bottom)}`)
      .replace(/\\sqrt\{([^{}]*)\}/g, (_, body: string) => `√${part(body)}`);
  }
  return out.replace(/\\(?=[a-zA-Z])/g, '').replace(/[ \t]{2,}/g, ' ');
}
