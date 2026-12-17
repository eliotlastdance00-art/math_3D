import { readdirSync, readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

/** Which layers of `src` each inner layer may import. Packages are allowed only if listed. */
const ALLOWED: Record<string, readonly string[]> = {
  domain: ['domain'],
  application: ['application', 'domain'],
};

const IMPORT = /(?:\bfrom|\bimport)\s*\(?\s*['"]([^'"]+)['"]/g;

/** `path` is relative to `src`, for example `domain/cut.ts`. */
export function importViolations(path: string, source: string): string[] {
  const allowed = ALLOWED[path.split('/')[0] ?? ''];
  if (!allowed) return [];
  return [...source.matchAll(IMPORT)]
    .map((match) => match[1] ?? '')
    .filter((target) => {
      if (!target.startsWith('.')) return true;
      const layer = new URL(target, `file:///${path}`).pathname.split('/')[1] ?? '';
      return !allowed.includes(layer);
    });
}

it('the domain may import only itself', () => {
  expect(importViolations('domain/cut.ts', "import { dot } from './vector'")).toEqual([]);
  expect(importViolations('domain/cut.ts', "import { useState } from 'react'")).toEqual(['react']);
  expect(importViolations('domain/cut.ts', "import '../i18n/format'")).toEqual(['../i18n/format']);
});

it('the application may import only itself and the domain', () => {
  expect(importViolations('application/task.ts', "import { cut } from '../domain/cut'")).toEqual([]);
  expect(
    importViolations('application/task.ts', "const p = import('../presentation/pages/HomePage')"),
  ).toEqual(['../presentation/pages/HomePage']);
});

it('the source tree follows these rules', () => {
  const src = new URL('../src/', import.meta.url);
  const broken = readdirSync(src, { recursive: true, encoding: 'utf8' })
    .filter((path) => /\.tsx?$/.test(path) && !path.includes('.test.'))
    .flatMap((path) =>
      importViolations(path, readFileSync(new URL(path, src), 'utf8')).map((t) => `${path} → ${t}`),
    );
  expect(broken).toEqual([]);
});
