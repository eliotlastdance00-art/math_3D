import { describe, expect, it } from 'vitest';
import { loadTool, saveTool, toolFromHash } from './tools';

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
    for (const hash of ['', '#', '#abc', '#KESIK', 'matrisa', '#matrisa/1']) {
      expect(toolFromHash(hash), hash).toBeNull();
    }
  });

  it('remembers the last tool and falls back to Kesik 3D', () => {
    const storage = memoryStorage();
    expect(loadTool(() => storage)).toBe('kesik');
    saveTool(() => storage, 'matrisa');
    expect(loadTool(() => storage)).toBe('matrisa');
    storage.setItem('math3d.tool', 'other');
    expect(loadTool(() => storage)).toBe('kesik');
  });

  it('works when storage is blocked', () => {
    const blocked = (): Storage => {
      throw new DOMException('blocked', 'SecurityError');
    };
    expect(loadTool(blocked)).toBe('kesik');
    expect(() => saveTool(blocked, 'matrisa')).not.toThrow();
  });
});
