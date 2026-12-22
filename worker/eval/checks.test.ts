import { describe, expect, it } from 'vitest';
import { checkReply, leaksAnswer } from './checks';

describe('the automatic checks on a tutor reply', () => {
  it('takes Latin Turkmen as Turkmen', () => {
    expect(checkReply('Kubuň bir granyny alalyň: kesik näçe tarapy kesýär?', 'tk').turkmen).toBe(true);
  });

  it('does not take Cyrillic, or text without Turkmen letters, as Turkmen', () => {
    expect(checkReply('Кубуň гранына серет', 'tk').turkmen).toBe(false);
    expect(checkReply('Look at the faces of the cube first.', 'tk').turkmen).toBe(false);
  });

  it('counts words', () => {
    expect(checkReply('Bir iki  üç\ndört', 'tk').words).toBe(4);
  });

  it('finds LaTeX and Markdown, and lets plain Unicode maths through', () => {
    expect(checkReply('Bu \\frac{1}{8} bolýar', 'tk').markup).toBe(true);
    expect(checkReply('Jogap $x^2$', 'tk').markup).toBe(true);
    expect(checkReply('**Ýatda sakla:** üç tarap', 'tk').markup).toBe(true);
    expect(checkReply('## Çözüw', 'tk').markup).toBe(true);
    expect(checkReply('P(A) = 1/8, x² ≤ 4, √2 · ε', 'tk').markup).toBe(false);
  });
});

describe('whether a reply gives the answer away before the guess', () => {
  it('finds the answer, also with a Turkmen ending', () => {
    expect(leaksAnswer('Kesik bäşburçlugy emele getirýär.', 'bäşburçluk')).toBe(true);
    expect(leaksAnswer('Jogap 1/8.', '1/8')).toBe(true);
  });

  it('does not find it when it is not there', () => {
    expect(leaksAnswer('Kesigiň kesýän granlaryny sana.', 'bäşburçluk')).toBe(false);
  });

  it('cannot tell for a yes or no answer, which any reply may say', () => {
    expect(leaksAnswer('Hawa, başlalyň.', 'hawa')).toBeNull();
    expect(leaksAnswer('Ýok, entek däl.', 'ýok')).toBeNull();
  });
});
