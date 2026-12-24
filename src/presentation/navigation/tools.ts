export const TOOLS = ['kesik', 'matrisa', 'funksiya', 'yzygiderlik', 'ahtimallyk', 'aylanma'] as const;
export type Tool = (typeof TOOLS)[number];
/** A tool, or the start page that leads to them. */
export type Page = Tool | 'home';

const KEY = 'math3d.tool';

const isTool = (value: unknown): value is Tool => TOOLS.some((tool) => tool === value);

/** `#kesik` → 'kesik'. Exact and case-sensitive: anything else is not an address of ours. */
export function toolFromHash(hash: string): Tool | null {
  const name = hash.startsWith('#') ? hash.slice(1) : null;
  return isTool(name) ? name : null;
}

/** No hash is the start page; any other hash that is not a tool is a place on the page. What follows `?` is for the tool. */
export function pageFromHash(hash: string): Page | null {
  return hash === '' || hash === '#' ? 'home' : toolFromHash(hash.split('?')[0] ?? '');
}

/** The tool open last time, if any. Takes a getter: reading `window.localStorage` throws when cookies are blocked. */
export function loadTool(storage: () => Storage): Tool | null {
  try {
    const saved = storage().getItem(KEY);
    return isTool(saved) ? saved : null;
  } catch {
    return null;
  }
}

export function saveTool(storage: () => Storage, tool: Tool): void {
  try {
    storage().setItem(KEY, tool);
  } catch {
    // The choice lasts until the page is closed.
  }
}
