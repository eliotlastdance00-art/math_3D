export const TOOLS = ['kesik', 'matrisa', 'funksiya', 'yzygiderlik', 'ahtimallyk'] as const;
export type Tool = (typeof TOOLS)[number];
export const DEFAULT_TOOL: Tool = 'kesik';

const KEY = 'math3d.tool';

const isTool = (value: unknown): value is Tool => TOOLS.some((tool) => tool === value);

/** `#kesik` → 'kesik'. Exact and case-sensitive: anything else is not an address of ours. */
export function toolFromHash(hash: string): Tool | null {
  const name = hash.startsWith('#') ? hash.slice(1) : null;
  return isTool(name) ? name : null;
}

/** Takes a getter because reading `window.localStorage` itself throws when cookies are blocked. */
export function loadTool(storage: () => Storage): Tool {
  try {
    const saved = storage().getItem(KEY);
    return isTool(saved) ? saved : DEFAULT_TOOL;
  } catch {
    return DEFAULT_TOOL;
  }
}

export function saveTool(storage: () => Storage, tool: Tool): void {
  try {
    storage().setItem(KEY, tool);
  } catch {
    // The choice lasts until the page is closed.
  }
}
