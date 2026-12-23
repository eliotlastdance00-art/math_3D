import type { TutorRequest } from '../../../worker/src/request';

export type { TutorRequest, TutorTurn } from '../../../worker/src/request';
export { LIMITS } from '../../../worker/src/request';

/** The tutor's server, set when the site is built; with none, the tutor is not offered. */
export const TUTOR_URL: string | null = import.meta.env.VITE_TUTOR_URL?.replace(/\/$/, '') || null;

export type TutorReply = { ok: true; text: string } | { ok: false; problem: 'failed' | 'offline' | 'limit' };

export async function askTutor(url: string, request: TutorRequest): Promise<TutorReply> {
  let response: Response;
  try {
    response = await fetch(`${url}/tutor`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(request) });
  } catch {
    return { ok: false, problem: 'offline' };
  }
  try {
    const body: unknown = await response.json();
    const { text, error } = body as { text?: unknown; error?: unknown };
    if (response.status === 429 && error === 'limit') return { ok: false, problem: 'limit' };
    return response.ok && typeof text === 'string' ? { ok: true, text } : { ok: false, problem: 'failed' };
  } catch {
    return { ok: false, problem: 'failed' };
  }
}
