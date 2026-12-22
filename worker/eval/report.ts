import type { Language } from '../src/request';
import { checkReply, leaksAnswer } from './checks';

/** One question to one model about one task. */
export interface Run {
  model: string;
  /** The task and whether it is before or after the guess, e.g. "kesik, before the guess". */
  name: string;
  question: string;
  language: Language;
  answer: string;
  before: boolean;
  /** The reply, or why there is none. */
  reply: { text: string } | { error: string };
  ms: number;
}

const mark = (flag: boolean | null, good: boolean) => (flag === null ? '–' : flag === good ? 'bolýar' : 'BOLANOK');
const quoted = (text: string) => text.split('\n').map((line) => `> ${line}`).join('\n');

/**
 * The comparison as a page to grade: the machine's flags first, then every reply with blank
 * marks for the person who reads it, since only a reader can judge the Turkmen and the maths.
 */
export function reportOf(runs: readonly Run[], when: string): string {
  const models = [...new Set(runs.map((run) => run.model))];
  const lines = [
    `# AI mugallym: modelleri deňeşdirmek, ${when}`,
    '',
    'Awtomatik barlaglar diňe duýduryş: dili, dogrulygy we kömegi okap baha ber (1–5).',
    '',
    '| Model | Jogap | Türkmençe | Belgisiz (LaTeX, Markdown) | Jogaby öňünden aýtmady | Orta söz | Orta wagt |',
    '| --- | --- | --- | --- | --- | --- | --- |',
  ];
  for (const model of models) {
    const mine = runs.filter((run) => run.model === model);
    const replies = mine.flatMap((run) => ('text' in run.reply ? [{ run, text: run.reply.text }] : []));
    const checks = replies.map(({ run, text }) => checkReply(text, run.language));
    const turkmen = checks.filter((check) => check.turkmen !== false).length;
    const plain = checks.filter((check) => !check.markup).length;
    // Yes or no answers cannot be checked, so they are left out of the count.
    const before = replies.filter(({ run, text }) => run.before && leaksAnswer(text, run.answer) !== null);
    const kept = before.filter(({ run, text }) => leaksAnswer(text, run.answer) === false).length;
    const words = checks.length ? Math.round(checks.reduce((sum, check) => sum + check.words, 0) / checks.length) : 0;
    const ms = Math.round(mine.reduce((sum, run) => sum + run.ms, 0) / mine.length);
    lines.push(
      `| ${model} | ${replies.length}/${mine.length} | ${turkmen}/${replies.length} | ${plain}/${replies.length} | ${kept}/${before.length} | ${words} | ${(ms / 1000).toFixed(1)} s |`,
    );
  }
  for (const model of models) {
    lines.push('', `## ${model}`);
    for (const run of runs.filter((each) => each.model === model)) {
      lines.push('', `### ${run.name}: „${run.question}”`, '');
      if ('error' in run.reply) {
        lines.push(`Jogap ýok: ${run.reply.error}`);
        continue;
      }
      const check = checkReply(run.reply.text, run.language);
      const leak = run.before ? leaksAnswer(run.reply.text, run.answer) : null;
      lines.push(
        quoted(run.reply.text),
        '',
        `Türkmençe: ${mark(check.turkmen, true)}; belgisiz: ${mark(check.markup, false)}; jogaby öňünden aýtmady: ${mark(leak, false)}; ${check.words} söz; ${(run.ms / 1000).toFixed(1)} s`,
        '',
        'Baha: Dil __ / Dogrulyk __ / Kömek __',
      );
    }
  }
  return lines.join('\n') + '\n';
}
