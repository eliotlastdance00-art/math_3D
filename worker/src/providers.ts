import type { TutorTurn } from './request';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

/** A model behind one interface: the site and the rules stay the same whichever answers. */
export type Provider = (messages: readonly ChatMessage[], maxTokens: number) => Promise<string>;

/** The Workers AI binding, as far as the tutor uses it. */
export interface AiInput {
  messages: readonly ChatMessage[];
  max_tokens: number;
  /** For models that think before replying (Gemma 4 does by default): false turns it off. */
  chat_template_kwargs?: { enable_thinking: boolean };
}

export interface AiBinding {
  run(model: string, input: AiInput): Promise<unknown>;
}

/**
 * What the model is asked. Thinking is off unless asked for: a thinking model can spend all of
 * max_tokens on it and leave the reply empty, and the tutor explains a solution it is given.
 */
export const aiInput = (messages: readonly ChatMessage[], maxTokens: number, thinking: boolean): AiInput =>
  thinking ? { messages, max_tokens: maxTokens } : { messages, max_tokens: maxTokens, chat_template_kwargs: { enable_thinking: false } };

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
  (ai: AiBinding, model: string, thinking = false): Provider =>
  async (messages, maxTokens) => {
    const result = await ai.run(model, aiInput(messages, maxTokens, thinking));
    const text = textOf(result);
    // The start of what came back goes to the log, so a new reply shape can be seen and read.
    if (text === null) throw new Error(`${model} gave no text: ${JSON.stringify(result)?.slice(0, 600)}`);
    return text;
  };
