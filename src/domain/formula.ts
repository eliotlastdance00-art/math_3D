/** A function of two variables, z = f(x, y). NaN or ±Infinity where it is not defined. */
export type Formula = (x: number, y: number) => number;
export type Parsed = { ok: true; f: Formula } | { ok: false; at: number };

/** Longer than anyone types for z = f(x, y); also keeps the parser's depth small. */
const MOST_LETTERS = 200;
const MOST_DEPTH = 40;

const FUNCTIONS: Record<string, (value: number) => number> = {
  sqrt: Math.sqrt,
  '√': Math.sqrt,
  sin: Math.sin,
  cos: Math.cos,
  tg: Math.tan,
  tan: Math.tan,
  ctg: (v) => 1 / Math.tan(v),
  cot: (v) => 1 / Math.tan(v),
  exp: Math.exp,
  ln: Math.log,
  abs: Math.abs,
};
const CONSTANTS: Record<string, number> = { pi: Math.PI, 'π': Math.PI, e: Math.E };
/** The letters of z = f(x, y); a sequence xₙ has the one letter n. */
const XY: readonly string[] = ['x', 'y'];
/** Longest first: a run of letters such as "xsin" is read greedily, as x · sin. */
const namesFor = (variables: readonly string[]) =>
  [...Object.keys(FUNCTIONS), ...Object.keys(CONSTANTS), ...variables].sort((a, b) => b.length - a.length);

type Token =
  | { kind: 'number'; value: number; at: number }
  | { kind: 'name'; value: string; at: number }
  | { kind: '+' | '-' | '*' | '/' | '^' | '(' | ')' | 'end'; at: number };

const SIGNS: Record<string, Token['kind']> = {
  '+': '+',
  '-': '-',
  '−': '-',
  '*': '*',
  '·': '*',
  '×': '*',
  '/': '/',
  ':': '/',
  '^': '^',
  '(': '(',
  ')': ')',
};
const POWERS: Record<string, number> = { '²': 2, '³': 3 };

class Unreadable extends Error {
  constructor(readonly at: number) {
    super(`unreadable at ${at}`);
  }
}

function tokens(text: string, names: readonly string[]): Token[] {
  const found: Token[] = [];
  let i = 0;
  while (i < text.length) {
    const char = text[i] ?? '';
    if (/\s/.test(char)) {
      i++;
      continue;
    }
    const number = /^(\d+([.,]\d+)?|[.,]\d+)/.exec(text.slice(i));
    if (number) {
      found.push({ kind: 'number', value: Number(number[0].replace(',', '.')), at: i });
      i += number[0].length;
      continue;
    }
    const sign = SIGNS[char];
    if (sign) {
      found.push({ kind: sign, at: i } as Token);
      i++;
      continue;
    }
    const power = POWERS[char];
    if (power !== undefined) {
      found.push({ kind: '^', at: i }, { kind: 'number', value: power, at: i });
      i++;
      continue;
    }
    const rest = text.slice(i).toLowerCase();
    const name = names.find((candidate) => rest.startsWith(candidate));
    if (!name) throw new Unreadable(i);
    found.push({ kind: 'name', value: name, at: i });
    i += name.length;
  }
  found.push({ kind: 'end', at: text.length });
  return found;
}

/**
 * Reads a formula as written in a textbook: "x^2 + y^2", "4x² + y²", "e^(-x^2-y^2)",
 * "x^2 sin y". No `eval`: the text becomes a tree of plain JavaScript functions.
 * `variables` are the letters it may use, in the order of the function's arguments:
 * ['n'] reads a sequence "1 + 1/n" as f(n, ·).
 */
export function parseFormula(text: string, variables: readonly string[] = XY): Parsed {
  if (text.length > MOST_LETTERS) return { ok: false, at: MOST_LETTERS };
  try {
    const list = tokens(text, namesFor(variables));
    let next = 0;
    let depth = 0;
    const peek = () => list[next] ?? list[list.length - 1]!;
    const take = () => list[next++] ?? list[list.length - 1]!;
    const expect = (kind: Token['kind']) => {
      const token = take();
      if (token.kind !== kind) throw new Unreadable(token.at);
    };
    const deeper = <T>(read: () => T): T => {
      if (++depth > MOST_DEPTH) throw new Unreadable(peek().at);
      const result = read();
      depth--;
      return result;
    };

    const sum = (): Formula =>
      deeper(() => {
        let left = product();
        for (;;) {
          const { kind } = peek();
          if (kind !== '+' && kind !== '-') return left;
          take();
          const [a, b] = [left, product()];
          left = kind === '+' ? (x, y) => a(x, y) + b(x, y) : (x, y) => a(x, y) - b(x, y);
        }
      });

    /** "2x", "x y", "(x+1)(x-1)": a number, name or bracket right after a factor multiplies it. */
    const product = (): Formula => {
      let left = signed();
      for (;;) {
        const { kind } = peek();
        if (kind === '*' || kind === '/') {
          take();
          const [a, b] = [left, signed()];
          left = kind === '*' ? (x, y) => a(x, y) * b(x, y) : (x, y) => a(x, y) / b(x, y);
        } else if (kind === 'number' || kind === 'name' || kind === '(') {
          const [a, b] = [left, power()];
          left = (x, y) => a(x, y) * b(x, y);
        } else return left;
      }
    };

    /** −x² is −(x²), as in the book. */
    const signed = (): Formula =>
      deeper(() => {
        const { kind } = peek();
        if (kind === '-') {
          take();
          const a = signed();
          return (x, y) => -a(x, y);
        }
        if (kind === '+') {
          take();
          return signed();
        }
        return power();
      });

    /** Right to left: 2^3^2 = 2^9. */
    const power = (): Formula => {
      const base = atom();
      if (peek().kind !== '^') return base;
      take();
      const exponent = signed();
      return (x, y) => base(x, y) ** exponent(x, y);
    };

    const atom = (): Formula =>
      deeper(() => {
        const token = take();
        if (token.kind === 'number') {
          const { value } = token;
          return () => value;
        }
        if (token.kind === '(') {
          const inside = sum();
          expect(')');
          return inside;
        }
        if (token.kind !== 'name') throw new Unreadable(token.at);
        const name = token.value;
        const slot = variables.indexOf(name);
        if (slot === 0) return (x) => x;
        if (slot === 1) return (_, y) => y;
        const constant = CONSTANTS[name];
        if (constant !== undefined) return () => constant;
        const apply = FUNCTIONS[name]!;
        // "sin(x)" or "sin x"; "sin x^2" is sin(x²).
        const argument = power();
        return (x, y) => apply(argument(x, y));
      });

    const f = sum();
    expect('end');
    return { ok: true, f };
  } catch (error) {
    if (error instanceof Unreadable) return { ok: false, at: error.at };
    throw error;
  }
}
