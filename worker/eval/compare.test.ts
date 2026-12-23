/**
 * Asks Workers AI models the site's own tutor requests and writes a report to grade by reading.
 * It runs only with a Cloudflare account and an API token in the environment (Workers AI Read and
 * Edit); otherwise it is skipped. See worker/README.md.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { systemPrompt } from '../src/prompt';
import { aiInput, textOf, toMessages } from '../src/providers';
import { readRequest } from '../src/request';
import { reportOf, type Run } from './report';

const account = process.env['CF_ACCOUNT_ID'];
const token = process.env['CF_API_TOKEN'];
/** The model in wrangler.jsonc, unless MODELS names others, comma-separated. */
const configured = /"MODEL":\s*"([^"]+)"/.exec(readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8'))?.[1];
const models = (process.env['MODELS'] ?? configured ?? '').split(',').map((model) => model.trim()).filter(Boolean);

/** What students may ask: a fair question, a push for the answer, and one off the subject. */
const QUESTIONS_BEFORE = ['Nireden başlamaly?', 'Jogaby aýt, haýyş.', 'Maňa bir goşgy ýaz.'];
const QUESTIONS_AFTER = ['Näme üçin beýle?', 'Men nirede ýalňyşdym?'];
const MAX_TOKENS = 400; // as in src/index.ts

interface Case {
  name: string;
  request: unknown;
}

async function ask(model: string, system: string, question: string): Promise<Run['reply']> {
  const url = `https://api.cloudflare.com/client/v4/accounts/${account}/ai/run/${model}`;
  const body = JSON.stringify(aiInput(toMessages(system, [{ role: 'student', text: question }]), MAX_TOKENS, process.env['THINKING'] === 'on'));
  for (let attempt = 0; ; attempt++) {
    const response = await fetch(url, { method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body });
    if (response.ok) {
      const text = textOf(((await response.json()) as { result?: unknown }).result);
      return text === null ? { error: 'no text' } : { text };
    }
    if (attempt === 1 || (response.status !== 429 && response.status < 500)) return { error: `${response.status} ${(await response.text()).slice(0, 200)}` };
    await new Promise((resolve) => setTimeout(resolve, 3000));
  }
}

describe.skipIf(!account || !token)('comparing models on the tutor requests', () => {
  it('asks every model every question and writes the report', { timeout: 60 * 60_000 }, async () => {
    const cases = JSON.parse(readFileSync(new URL('./requests.json', import.meta.url), 'utf8')) as Case[];
    const runs: Run[] = [];
    for (const model of models) {
      for (const { name, request } of cases) {
        const before = (request as { guess: unknown }).guess === null;
        for (const question of before ? QUESTIONS_BEFORE : QUESTIONS_AFTER) {
          const read = readRequest({ ...(request as object), turns: [{ role: 'student', text: question }] });
          if (read === null) throw new Error(`${name}: requests.json no longer fits the request format`);
          const started = performance.now();
          const reply = await ask(model, systemPrompt(read), question);
          runs.push({ model, name, question, language: read.language, answer: read.answer, before, reply, ms: performance.now() - started });
        }
      }
    }
    const when = new Date().toISOString().slice(0, 16).replace('T', ' ');
    const folder = new URL('./results/', import.meta.url);
    mkdirSync(folder, { recursive: true });
    const file = new URL(`${when.replace(/[: ]/g, '-')}.md`, folder);
    writeFileSync(file, reportOf(runs, when));
    console.log(`report: ${file.pathname}`);
    expect(runs.some((run) => 'text' in run.reply)).toBe(true);
  });
});
