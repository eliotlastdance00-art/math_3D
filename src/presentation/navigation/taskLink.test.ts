import { describe, expect, it } from 'vitest';
import { sharedTaskOf, taskHash, type SharedTask } from './taskLink';

describe('task links', () => {
  it('writes a task into an address and reads it back', () => {
    const tasks: SharedTask[] = [
      { tool: 'matrisa', seed: 123456 },
      { tool: 'ahtimallyk', seed: 0 },
      { tool: 'kesik', spec: { kind: 'cube', a: 6 }, seed: 99 },
      { tool: 'kesik', spec: { kind: 'cuboid', a: 6, b: 4, c: 3 }, seed: 2 ** 32 - 1 },
      { tool: 'kesik', spec: { kind: 'pyramid', a: 8, h: 12 }, seed: 7 },
    ];
    for (const task of tasks) expect(sharedTaskOf(taskHash(task))).toEqual(task);
    expect(taskHash({ tool: 'kesik', spec: { kind: 'cuboid', a: 6, b: 4, c: 3 }, seed: 35 })).toBe('#kesik?task=cuboid-6-4-3-z');
  });

  it('reads nothing from an address that does not hold a task', () => {
    for (const hash of ['', '#matrisa', '#matrisa?task=', '#matrisa?task=ABC', '#abc?task=12', '#kesik?task=12', '#kesik?task=cube-1-12', '#kesik?task=cube-6-6-12', '#kesik?task=ball-6-12', '#kesik?task=constructor-6-1']) {
      expect(sharedTaskOf(hash), hash).toBeNull();
    }
  });
});
