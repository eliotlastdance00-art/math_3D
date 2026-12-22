import { parseSeed, seedText } from '../../application/seed';
import { parseSize, SIZES, sizeOf } from '../../application/sizes';
import type { SolidKind, SolidSpec } from '../../domain/solids';
import { toolFromHash, type Tool } from './tools';

/**
 * A task as a link carries it: `#matrisa?task=k3x9p2`. A Kesik task also names its solid and
 * sizes, as its points follow from them: `#kesik?task=cuboid-6-4-3-k3x9p2`.
 */
export type SharedTask = { tool: 'kesik'; spec: SolidSpec; seed: number } | { tool: Exclude<Tool, 'kesik'>; seed: number };

const isKind = (name: string): name is SolidKind => Object.hasOwn(SIZES, name);

function specOf(kind: string, sizes: readonly string[]): SolidSpec | null {
  if (!isKind(kind) || sizes.length !== SIZES[kind].length) return null;
  const values = sizes.map(parseSize);
  if (values.some((value) => value === null)) return null;
  return Object.fromEntries([['kind', kind], ...SIZES[kind].map(({ name }, i) => [name, values[i]])]) as SolidSpec;
}

/** The task in an address, or null when there is none or it cannot be read. */
export function sharedTaskOf(hash: string): SharedTask | null {
  const [place = '', query = ''] = hash.split('?');
  const tool = toolFromHash(place);
  const word = new URLSearchParams(query).get('task');
  if (!tool || !word) return null;
  if (tool !== 'kesik') {
    const seed = parseSeed(word);
    return seed === null ? null : { tool, seed };
  }
  const [kind = '', ...rest] = word.split('-');
  const seed = parseSeed(rest.at(-1) ?? '');
  const spec = specOf(kind, rest.slice(0, -1));
  return seed === null || !spec ? null : { tool, spec, seed };
}

export function taskHash(task: SharedTask): string {
  const word =
    task.tool === 'kesik'
      ? [task.spec.kind, ...SIZES[task.spec.kind].map(({ name }) => sizeOf(task.spec, name)), seedText(task.seed)].join('-')
      : seedText(task.seed);
  return `#${task.tool}?task=${word}`;
}

/** The seed of a task the address brings for this tool, read once when the tool opens. */
export function sharedSeed(tool: Exclude<Tool, 'kesik'>): number | null {
  const task = sharedTaskOf(location.hash);
  return task?.tool === tool ? task.seed : null;
}

export function sharedCut(): { spec: SolidSpec; seed: number } | null {
  const task = sharedTaskOf(location.hash);
  return task?.tool === 'kesik' ? task : null;
}

/** Once the student moves on from the task they were sent, the address no longer names it. */
export function forgetSharedTask(): void {
  const [place = '', query] = location.hash.split('?');
  if (query !== undefined) history.replaceState(history.state, '', place);
}

/** The whole link, to send: this page's address with the task in place of its hash. */
export const taskAddress = (task: SharedTask): string => location.origin + location.pathname + taskHash(task);
