import { describe, expect, it } from 'vitest';
import { CHANCE_QUESTIONS, compareTask, FIRST_TASK, newChanceTask, ordersOf, reduced, type ChanceTask } from './chanceTask';
import { nextSeeded } from './seed';

/** Small seeded generator, so a failure can be repeated. */
function random(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let x = Math.imul(state ^ (state >>> 15), 1 | state);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

/** Counted here with plain loops, apart from the app's own counting. */
function count(task: ChanceTask, sum = task.sum): [number, number] {
  const values = task.thing === 'die' ? [1, 2, 3, 4, 5, 6] : [0, 1];
  const top = values[values.length - 1];
  let [m, n] = [0, 0];
  for (const a of values)
    for (const b of values)
      for (const c of task.count === '3' ? values : [null]) {
        const all = [a, b, ...(c === null ? [] : [c])];
        n++;
        const isIn = {
          sum: all.reduce((s, v) => s + v, 0) === sum,
          any: all.some((v) => v === top),
          same: new Set(all).size === 1,
          even: all.filter((v) => v % 2).length === 0,
        }[task.kind];
        if (isIn) m++;
      }
  return [m, n];
}

describe.each(CHANCE_QUESTIONS)('%s', (question) => {
  const next = random(11);
  const tasks = Array.from({ length: 400 }, () => newChanceTask(next, question));

  it('has the right answer among different options', () => {
    for (const task of tasks) {
      const label = JSON.stringify(task);
      const [m, n] = count(task);
      const right = task.options[task.correct]!;
      expect(new Set(task.options.map((option) => JSON.stringify(option))).size, label).toBe(task.options.length);
      expect(task.options, label).toHaveLength(question === 'likelier' ? 3 : 4);
      if (task.compared) {
        const [a, b] = task.compared.map((sum) => count(task, sum)[0]) as [number, number];
        expect(right, label).toEqual(a === b ? { kind: 'equal' } : { kind: 'number', value: task.compared[a > b ? 0 : 1] });
      } else if (question === 'count') {
        expect(right, label).toEqual({ kind: 'number', value: m });
      } else {
        expect(right, label).toEqual({ kind: 'fraction', ...reduced(m, n) });
        const equal = task.options.filter((o) => o.kind === 'fraction' && Math.abs(o.p / o.q - m / n) < 1e-9);
        expect(equal, label).toHaveLength(1);
      }
    }
  });

  it('puts the right answer in more than one place', () => {
    expect(new Set(tasks.map((task) => task.correct)).size).toBeGreaterThan(1);
  });
});

it('opens with 9 or 10 on three dice, and the answer is 10', () => {
  expect(FIRST_TASK).toMatchObject({ compared: [9, 10], sum: 10, count: '3', correct: 1 });
});

it('sums as far from the ends are equally likely', () => {
  expect(compareTask('3', 12, 9)).toMatchObject({ compared: [9, 12], correct: 2 });
});

it('orders add up to the count: 9 is 3 · 6 + 2 · 3 + 1, 10 is 3 · 6 + 3 · 3', () => {
  expect(ordersOf({ ...FIRST_TASK, sum: 9 })).toEqual([{ choices: 3, orders: 6 }, { choices: 2, orders: 3 }, { choices: 1, orders: 1 }]);
  expect(ordersOf({ ...FIRST_TASK, sum: 10 })).toEqual([{ choices: 3, orders: 6 }, { choices: 3, orders: 3 }]);
  expect(ordersOf({ thing: 'die', count: '2', kind: 'sum', sum: 8 })).toEqual([{ choices: 2, orders: 2 }, { choices: 1, orders: 1 }]);
});

it('never asks the same kind of question twice running', () => {
  const next = random(3);
  let task = FIRST_TASK;
  for (let i = 0; i < 100; i++) {
    const following = nextSeeded((r) => newChanceTask(r), task, next).task;
    expect(following.question).not.toBe(task.question);
    task = following;
  }
});
