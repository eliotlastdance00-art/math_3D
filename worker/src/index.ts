import { plainText } from './plain';
import { systemPrompt } from './prompt';
import { toMessages, workersAi, type AiBinding, type Provider } from './providers';
import { readRequest } from './request';

export interface Env {
  AI?: AiBinding;
  /** Which model answers: only "workers-ai" for now; paid ones get their own adapter. */
  PROVIDER: string;
  MODEL: string;
  /** "on" lets a thinking model think before it replies; anything else turns it off. */
  THINKING?: string;
  /** Sites that may ask, comma-separated, e.g. "https://eliotlastdance00-art.github.io". */
  ALLOWED_ORIGINS: string;
}

/** A reply of 120 words in Turkmen or Russian needs well under 400 tokens. */
const MAX_TOKENS = 400;
/** The largest request the limits in request.ts allow is about 16 kB. */
const MAX_BODY = 24_000;

export function providerFor(env: Env): Provider | null {
  if (env.PROVIDER === 'workers-ai' && env.AI && env.MODEL) return workersAi(env.AI, env.MODEL, env.THINKING === 'on');
  return null;
}

function json(body: unknown, status: number, origin: string | null): Response {
  const headers: Record<string, string> = { 'content-type': 'application/json; charset=utf-8', vary: 'Origin' };
  if (origin) headers['access-control-allow-origin'] = origin;
  return new Response(JSON.stringify(body), { status, headers });
}

export async function handle(request: Request, env: Env, provider: Provider | null = providerFor(env)): Promise<Response> {
  const allowed = env.ALLOWED_ORIGINS.split(',').map((item) => item.trim());
  const origin = request.headers.get('origin');
  const known = origin !== null && allowed.includes(origin) ? origin : null;
  if (!known) return json({ error: 'origin' }, 403, null);
  if (request.method === 'OPTIONS') {
    return new Response(null, {
      status: 204,
      headers: { 'access-control-allow-origin': known, 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400', vary: 'Origin' },
    });
  }
  if (request.method !== 'POST' || new URL(request.url).pathname !== '/tutor') return json({ error: 'not-found' }, 404, known);
  if (!provider) return json({ error: 'not-configured' }, 503, known);

  const raw = await request.text();
  if (raw.length > MAX_BODY) return json({ error: 'invalid' }, 413, known);
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ error: 'invalid' }, 400, known);
  }
  const tutor = readRequest(body);
  if (!tutor) return json({ error: 'invalid' }, 400, known);

  try {
    const text = await provider(toMessages(systemPrompt(tutor), tutor.turns), MAX_TOKENS);
    return json({ text: plainText(text) }, 200, known);
  } catch (error) {
    // The site says so and the task goes on. Workers AI error 3036 is the day's free allocation
    // used up; it comes back at 00:00 UTC, which the site tells the student.
    console.error(error);
    if (/\b3036\b|daily free allocation/i.test(String(error))) return json({ error: 'limit' }, 429, known);
    return json({ error: 'failed' }, 502, known);
  }
}

export default { fetch: (request: Request, env: Env) => handle(request, env) };
