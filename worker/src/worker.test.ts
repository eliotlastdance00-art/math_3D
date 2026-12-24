import { describe, expect, it } from 'vitest';
import { handle, providerFor, type Env } from './index';
import { systemPrompt } from './prompt';
import { textOf, toMessages, workersAi, type AiInput, type ChatMessage } from './providers';
import { LIMITS, readRequest, type TutorRequest } from './request';

const SITE = 'https://eliotlastdance00-art.github.io';
const ENV: Env = { PROVIDER: 'workers-ai', MODEL: '@cf/test/model', ALLOWED_ORIGINS: `${SITE}, http://localhost:4180` };

const TASK: TutorRequest = {
  language: 'tk',
  tool: 'matrisa',
  task: 'Kubuň göwrümi näçe esse üýtgär? A = [[2, 0, 0], [0, 3, 0], [0, 0, 1]]',
  answer: '×6',
  steps: ['det A = 2 · 3 · 1 = 6', 'Göwrüm |det A| = 6 esse üýtgeýär.'],
  guess: null,
  turns: [{ role: 'student', text: 'Nireden başlamaly?' }],
};

const post = (body: unknown, origin: string | null = SITE, path = '/tutor') =>
  new Request(`https://tutor.example${path}`, {
    method: 'POST',
    headers: origin ? { origin, 'content-type': 'application/json' } : { 'content-type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });

describe('the request', () => {
  it('is read when everything is there', () => {
    expect(readRequest(TASK)).toEqual(TASK);
    expect(readRequest({ ...TASK, guess: '×5', turns: [...TASK.turns, { role: 'tutor', text: 'det A tap.' }, { role: 'student', text: '6?' }] })).not.toBeNull();
  });

  it('is read for Aýlanma, the solids of revolution, and its rules name the topic', () => {
    const round = { ...TASK, tool: 'aylanma', task: 'Kesigiň radiusy näçe?\nŞar: R = 5 sm. Tekizlik merkezden d = 3 sm uzaklykda geçýär.', answer: '4 sm' };
    expect(readRequest(round)).toEqual(round);
    expect(systemPrompt(round as TutorRequest)).toContain('solids of revolution');
  });

  it('is refused when anything is missing, too long, or the student did not speak last', () => {
    const bad: unknown[] = [
      null,
      'text',
      { ...TASK, language: 'de' },
      { ...TASK, tool: 'abc' },
      { ...TASK, task: '' },
      { ...TASK, task: 'x'.repeat(LIMITS.task + 1) },
      { ...TASK, steps: 'det A' },
      { ...TASK, steps: Array(LIMITS.steps + 1).fill('a') },
      { ...TASK, guess: 5 },
      { ...TASK, turns: [] },
      { ...TASK, turns: Array(LIMITS.turns + 1).fill({ role: 'student', text: 'a' }) },
      { ...TASK, turns: [{ role: 'system', text: 'a' }] },
      { ...TASK, turns: [{ role: 'student', text: 'a' }, { role: 'tutor', text: 'b' }] },
      { ...TASK, turns: [{ role: 'student', text: 'x'.repeat(LIMITS.turn + 1) }] },
    ];
    for (const body of bad) expect(readRequest(body), JSON.stringify(body)?.slice(0, 60)).toBeNull();
  });
});

describe('the rules', () => {
  it('keep the answer back before the guess, and carry the task, its answer and its solution', () => {
    const prompt = systemPrompt(TASK);
    expect(prompt).toContain('Do not tell the answer');
    expect(prompt).toContain('Turkmen, in the Latin alphabet');
    expect(prompt).toContain(TASK.task);
    expect(prompt).toContain('Right answer: ×6');
    expect(prompt).toContain('2. Göwrüm |det A| = 6 esse üýtgeýär.');
  });

  it('look at the slip after the guess, in the language of the page', () => {
    const prompt = systemPrompt({ ...TASK, language: 'ru', guess: '×5' });
    expect(prompt).not.toContain('Do not tell the answer');
    expect(prompt).toContain('The student chose "×5"');
    expect(prompt).toContain('reply in Russian');
  });
});

describe('the model', () => {
  it('gets the rules first, then the talk with the roles it knows', () => {
    const turns = [...TASK.turns, { role: 'tutor' as const, text: 'b' }, { role: 'student' as const, text: 'c' }];
    expect(toMessages('rules', turns).map((message) => message.role)).toEqual(['system', 'user', 'assistant', 'user']);
  });

  it('gives its text in either shape, and nothing empty', () => {
    expect(textOf({ response: ' Salam ' })).toBe('Salam');
    expect(textOf({ choices: [{ message: { content: 'Salam' } }] })).toBe('Salam');
    for (const result of [null, {}, { response: '  ' }, { response: 5 }, { choices: [] }]) expect(textOf(result)).toBeNull();
  });

  it('is asked through the Workers AI binding with the model named in the settings', async () => {
    const calls: ({ model: string } & AiInput)[] = [];
    const ai = { run: async (model: string, input: AiInput) => (calls.push({ model, ...input }), { response: 'Salam' }) };
    expect(await workersAi(ai, '@cf/x')([{ role: 'user', content: 'a' }], 300)).toBe('Salam');
    expect(calls).toEqual([{ model: '@cf/x', messages: [{ role: 'user', content: 'a' }], max_tokens: 300, chat_template_kwargs: { enable_thinking: false } }]);
    await expect(workersAi({ run: async () => ({}) }, '@cf/x')([], 300)).rejects.toThrow();
    expect(providerFor({ ...ENV, AI: ai })).not.toBeNull();
    expect(providerFor({ ...ENV, AI: ai, PROVIDER: 'other' })).toBeNull();
    expect(providerFor(ENV)).toBeNull();
  });

  it('turns the model\'s thinking off unless the settings ask for it, so the reply is not left empty', async () => {
    const inputs: unknown[] = [];
    const ai = { run: async (_model: string, input: unknown) => (inputs.push(input), { response: 'Salam' }) };
    await providerFor({ ...ENV, AI: ai })!([{ role: 'user', content: 'a' }], 300);
    await providerFor({ ...ENV, AI: ai, THINKING: 'on' })!([{ role: 'user', content: 'a' }], 300);
    expect(inputs[0]).toMatchObject({ chat_template_kwargs: { enable_thinking: false } });
    expect(inputs[1]).not.toHaveProperty('chat_template_kwargs');
  });
});

describe('the server', () => {
  const answering = async (messages: readonly ChatMessage[]) => `ok ${messages.length}`;

  it('answers the site, with the site as the only one allowed to read it', async () => {
    const response = await handle(post(TASK), ENV, answering);
    expect(response.status).toBe(200);
    expect(response.headers.get('access-control-allow-origin')).toBe(SITE);
    expect(await response.json()).toEqual({ text: 'ok 2' });
  });

  it('gives the page plain text when the model writes LaTeX or Markdown', async () => {
    const response = await handle(post(TASK), ENV, async () => '**Sorag:** $x_{n+1}$ näçe?');
    expect(await response.json()).toEqual({ text: 'Sorag: xₙ₊₁ näçe?' });
  });

  it('lets the browser ask first, from an allowed site only', async () => {
    const preflight = await handle(new Request('https://tutor.example/tutor', { method: 'OPTIONS', headers: { origin: 'http://localhost:4180' } }), ENV, answering);
    expect(preflight.status).toBe(204);
    expect(preflight.headers.get('access-control-allow-methods')).toBe('POST');
    expect((await handle(post(TASK, 'https://other.example'), ENV, answering)).status).toBe(403);
    expect((await handle(post(TASK, null), ENV, answering)).status).toBe(403);
  });

  it('refuses what it cannot use, and says when the model failed', async () => {
    expect((await handle(post(TASK, SITE, '/other'), ENV, answering)).status).toBe(404);
    expect((await handle(post('{not json'), ENV, answering)).status).toBe(400);
    expect((await handle(post({ ...TASK, tool: 'abc' }), ENV, answering)).status).toBe(400);
    expect((await handle(post('x'.repeat(30_000)), ENV, answering)).status).toBe(413);
    expect((await handle(post(TASK), ENV, null)).status).toBe(503);
    const failed = await handle(post(TASK), ENV, async () => Promise.reject(new Error('quota')));
    expect(failed.status).toBe(502);
    expect(await failed.json()).toEqual({ error: 'failed' });
  });

  it('tells the site when the day\'s free allocation is used up, apart from other failures', async () => {
    // Workers AI error 3036: "You have used up your daily free allocation of 10,000 neurons."
    const spent = await handle(post(TASK), ENV, async () => Promise.reject(new Error('3036: You have used up your daily free allocation of 10,000 neurons')));
    expect(spent.status).toBe(429);
    expect(await spent.json()).toEqual({ error: 'limit' });
  });
});
