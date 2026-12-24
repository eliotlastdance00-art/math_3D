import { describe, expect, it } from 'vitest';
import { loadTool, pageFromHash, saveTool, toolFromHash } from './tools';

function memoryStorage(): Storage {
  const items = new Map<string, string>();
  return {
    get length() {
      return items.size;
    },
    clear: () => items.clear(),
    getItem: (key) => items.get(key) ?? null,
    key: (index) => [...items.keys()][index] ?? null,
    removeItem: (key) => void items.delete(key),
    setItem: (key, value) => void items.set(key, value),
  };
}

describe('tools', () => {
  it('reads the tool from the address', () => {
    expect(toolFromHash('#kesik')).toBe('kesik');
    expect(toolFromHash('#matrisa')).toBe('matrisa');
    expect(toolFromHash('#aylanma')).toBe('aylanma');
    for (const hash of ['', '#', '#abc', '#KESIK', 'matrisa', '#matrisa/1']) {
      expect(toolFromHash(hash), hash).toBeNull();
    }
  });

  it('reads the start page from an address without a tool', () => {
    expect(pageFromHash('')).toBe('home');
    expect(pageFromHash('#')).toBe('home');
    expect(pageFromHash('#funksiya')).toBe('funksiya');
    expect(pageFromHash('#worksheet')).toBeNull();
    expect(pageFromHash('#matrisa?task=k3x9')).toBe('matrisa');
  });

  it('remembers the last tool, and none before the first', () => {
    const storage = memoryStorage();
    expect(loadTool(() => storage)).toBeNull();
    saveTool(() => storage, 'matrisa');
    expect(loadTool(() => storage)).toBe('matrisa');
    storage.setItem('math3d.tool', 'other');
    expect(loadTool(() => storage)).toBeNull();
  });

  it('works when storage is blocked', () => {
    const blocked = (): Storage => {
      throw new DOMException('blocked', 'SecurityError');
    };
    expect(loadTool(blocked)).toBeNull();
    expect(() => saveTool(blocked, 'matrisa')).not.toThrow();
  });
});
