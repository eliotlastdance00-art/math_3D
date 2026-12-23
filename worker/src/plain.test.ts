import { describe, expect, it } from 'vitest';
import { plainText } from './plain';

describe('a reply made plain for the page, which shows text and not LaTeX or Markdown', () => {
  it('drops LaTeX delimiters and writes indices and powers in Unicode', () => {
    expect(plainText('Agzany $x_{n+1}$ tap, soň $n$ goý.')).toBe('Agzany xₙ₊₁ tap, soň n goý.');
    expect(plainText('\\(z = x^{2}+2y^{2}+xy-x+y\\)')).toBe('z = x²+2y²+xy-x+y');
    expect(plainText('\\(f_{y}(0,1)\\) we x_n, a^2')).toBe('f_y(0,1) we xₙ, a²');
  });

  it('writes fractions with a slash, bracketing what needs it', () => {
    expect(plainText('\\frac{27}{216} = \\frac{1}{8}')).toBe('27/216 = 1/8');
    expect(plainText('\\(x_{n}= \\dfrac{n-2}{3n+1}\\)')).toBe('xₙ= (n-2)/(3n+1)');
    expect(plainText('\\frac{7}{(3n+1)(3n+4)}')).toBe('7/((3n+1)(3n+4))');
  });

  it('turns commands into their symbols and spacing into spaces', () => {
    expect(plainText('6 \\cdot 6, \\(n\\ge 1\\), x \\le y, \\varepsilon, \\sqrt{2}')).toBe('6 · 6, n≥ 1, x ≤ y, ε, √2');
    expect(plainText('\\(x^{2},\\;2y^{2}\\)')).toBe('x², 2y²');
    expect(plainText('\\(\\frac{d}{dy}(y^{2})=2y\\)')).toBe('d/dy(y²)=2y');
  });

  it('drops Markdown emphasis and headings', () => {
    expect(plainText('**Sorag:** näçe?\n## Çözüw')).toBe('Sorag: näçe?\nÇözüw');
    expect(plainText('Haýsy ädimde? **4y däl, 2y')).toBe('Haýsy ädimde? 4y däl, 2y');
  });

  it('keeps a power or index it has no Unicode letter for readable', () => {
    expect(plainText('$e^{iq}$ we $a_{bc}$')).toBe('e^(iq) we a_(bc)');
  });

  it('leaves plain Unicode maths, prices and sets alone', () => {
    const plain = 'P(A) = 27/216 = 1/8, x² ≤ 4, √2 · ε, A = {1, 2}, 5 $ ýok';
    expect(plainText(plain)).toBe(plain);
  });
});
