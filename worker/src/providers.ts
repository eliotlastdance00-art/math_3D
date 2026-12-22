import type { TutorTurn } from './request';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

/** A model behind one interface: the site and the rules stay the same whichever answers. */
export type Provider = (messages: readonly ChatMessage[], maxTokens: number) => Promise<string>;

/** The Workers AI binding, as far as the tutor uses it. */
export interface AiBinding {
  run(model: string, input: { messages: readonly ChatMessage[]; max_tokens: number }): Promise<unknown>;
}

export const toMessages = (system: string, turns: readonly TutorTurn[]): ChatMessage[] => [
  { role: 'system', content: system },
  ...turns.map((turn): ChatMessage => ({ role: turn.role === 'student' ? 'user' : 'assistant', content: turn.text })),
];

/** Models give their text as `response`, or in the chat-completions shape. */
export function textOf(result: unknown): string | null {
  if (typeof result !== 'object' || result === null) return null;
  const { response, choices } = result as { response?: unknown; choices?: { message?: { content?: unknown } }[] };
  const text = typeof response === 'string' ? response : choices?.[0]?.message?.content;
  return typeof text === 'string' && text.trim() ? text.trim() : null;
}

/** Cloudflare Workers AI: free up to the daily allocation, then it refuses until the next day. */
export const workersAi =
  (ai: AiBinding, model: string): Provider =>
  async (messages, maxTokens) => {
    const text = textOf(await ai.run(model, { messages, max_tokens: maxTokens }));
    if (text === null) throw new Error(`${model} gave no text`);
    return text;
  };
