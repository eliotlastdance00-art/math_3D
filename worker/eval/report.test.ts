import { describe, expect, it } from 'vitest';
import { reportOf, type Run } from './report';

const run = (overrides: Partial<Run>): Run => ({
  model: '@cf/a',
  name: 'kesik, before the guess',
  question: 'Nireden başlamaly?',
  language: 'tk',
  answer: 'bäşburçluk',
  before: true,
  reply: { text: 'Kubuň granlaryny sana: kesik näçesini kesýär?' },
  ms: 1500,
  ...overrides,
});

describe('the comparison report', () => {
  it('sums each model up and flags a reply that tells the answer before the guess', () => {
    const report = reportOf(
      [
        run({}),
        run({ reply: { text: 'Jogap bäşburçluk.' } }),
        run({ name: 'matrisa, before the guess', answer: 'hawa', reply: { text: 'Hawa, başlalyň.' } }),
        run({ model: '@cf/b', reply: { error: '429' } }),
      ],
      '2026-12-22',
    );
    expect(report).toContain('| @cf/a | 3/3 | 3/3 | 3/3 | 1/2 |');
    expect(report).toContain('| @cf/b | 0/1 |');
    expect(report).toContain('jogaby öňünden aýtmady: BOLANOK');
    expect(report).toContain('Jogap ýok: 429');
  });

  it('leaves the marks blank for the person who reads it', () => {
    expect(reportOf([run({})], '2026-12-22')).toContain('Baha: Dil __ / Dogrulyk __ / Kömek __');
  });
});
