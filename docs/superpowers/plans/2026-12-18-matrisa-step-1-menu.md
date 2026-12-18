# Matrisa 3D, 1-nji ädim: menýu we salgylar

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A menu with Kesik 3D and Matrisa 3D at the top, reachable at `#kesik` and `#matrisa`, with Kesik 3D working exactly as before.

**Architecture:** A pure `tools.ts` reads the tool from the address and from storage. `useTool` keeps it in step with `location.hash`. `App` shows the Kesik page or a short Matrisa page; both use one `SiteHeader` (brand, menu, languages).

**Tech Stack:** React 19, TypeScript 6 strict, Vitest, Playwright. No new packages.

**Spec:** `docs/superpowers/specs/2026-12-18-matrisa-3d-design.md` (sections 4 "Menýu" and 12, step 1). Issue #17.

## Global Constraints

- Menu line, from the spec: `Math 3D    [Kesik 3D]  Matrisa 3D    TK  RU  EN`.
- Addresses `#kesik` and `#matrisa`. No separate home page. First visit opens Kesik 3D; later visits open the last tool used.
- Kesik 3D must not change: all current unit (194) and browser (47) tests pass unchanged, except the brand text.
- Tool names are the same in every language: "Kesik 3D", "Matrisa 3D".
- Texts exist in tk, ru, en; the `Messages` type enforces it.
- No horizontal scroll at 360 px. Touch targets at least 44 px. Visible focus ring.
- Layers: `presentation/navigation` may use `i18n`; `domain` and `application` untouched.

## Review Focus

1. An unknown address such as `#abc` or `#KESIK`: open the saved tool or Kesik 3D, never a blank page (Task 1 test, Task 2 test).
2. Storage blocked (private mode): the menu still works; nothing is remembered (Task 1 test, Task 2 test).
3. The browser's Back button after Kesik → Matrisa: returns to Kesik 3D (Task 2 test).
4. Russian at 360 px: brand, menu and languages wrap without sideways scroll (Task 3 test).
5. Keyboard: Tab reaches both menu links, the current one is marked for screen readers (Task 3 test).

Known, accepted: going to Matrisa 3D and back starts Kesik 3D afresh (its cut is not kept). Keeping it would leave the Kesik worksheet in the printed page.

---

### Task 1: Which tool is open

**Files:**
- Create: `src/presentation/navigation/tools.ts`
- Test: `src/presentation/navigation/tools.test.ts`

**Interfaces:**
- Produces:
  - `export const TOOLS = ['kesik', 'matrisa'] as const; export type Tool = (typeof TOOLS)[number];`
  - `toolFromHash(hash: string): Tool | null` — `'#kesik'` → `'kesik'`; anything else → `null`. Exact, case-sensitive.
  - `loadTool(storage: () => Storage): Tool` — saved value or `'kesik'`; never throws.
  - `saveTool(storage: () => Storage, tool: Tool): void` — never throws.
  - Storage key `'math3d.tool'`. Same getter pattern as `src/i18n/language.ts`.

- [ ] **Step 1: Write the failing tests**

```ts
it('reads the tool from the address', () => {
  expect(toolFromHash('#kesik')).toBe('kesik');
  expect(toolFromHash('#matrisa')).toBe('matrisa');
  for (const hash of ['', '#', '#abc', '#KESIK', 'matrisa', '#matrisa/1']) expect(toolFromHash(hash)).toBeNull();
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
  const blocked = () => { throw new DOMException('blocked', 'SecurityError'); };
  expect(loadTool(blocked)).toBe('kesik');
  expect(() => saveTool(blocked, 'matrisa')).not.toThrow();
});
```
(`memoryStorage()` is a small Map-backed `Storage` in the test file.)

- [ ] **Step 2:** `npx vitest run src/presentation/navigation` → FAIL (module missing).
- [ ] **Step 3:** Implement the interface above.
- [ ] **Step 4:** Same command → PASS.

### Task 2: Following the address

**Files:**
- Create: `src/presentation/navigation/useTool.ts`, `src/presentation/pages/App.tsx`, `src/presentation/pages/MatrixPage.tsx`
- Modify: `src/main.tsx` (render `App`), `src/i18n/I18nProvider.tsx` (drop the title effect), `src/i18n/messages.ts`, `src/i18n/locales/{tk,ru,en}.ts`
- Test: `tests/e2e/navigation.spec.ts`

**Interfaces:**
- Consumes: Task 1.
- Produces:
  - `useTool(): Tool` — start: `toolFromHash(location.hash) ?? loadTool(...)`; on `hashchange`, a known tool replaces the state and is saved; an unknown hash keeps the current tool.
  - `MatrixPage()` — `SiteHeader` (Task 3; until then a plain `<header>`), `<h1>Matrisa 3D</h1>`, one paragraph `m.matrix.soon`.
  - `App()` — `tool === 'kesik' ? <HomePage /> : <MatrixPage />`; sets `document.title` from `m.pageTitle` or `m.matrix.pageTitle`.
  - `Messages` gains `toolGroup: string` and `matrix: { pageTitle: string; soon: string }`.
- Texts (exact):
  - tk: `toolGroup: 'Gurallar'`, `pageTitle: 'Matrisa 3D: matrisa giňişligi nähili üýtgedýär'`, `soon: 'Bu bölüm taýýarlanýar. Matrisanyň sanlaryny ýazarsyň we giňişligiň nähili üýtgeýändigini görersiň: kub süýnýär, aýlanýar ýa-da ýasy bolýar.'`
  - ru: `'Инструменты'`, `'Matrisa 3D: как матрица меняет пространство'`, `'Этот раздел готовится. Ты будешь вводить числа матрицы и видеть, как меняется пространство: куб растягивается, поворачивается или становится плоским.'`
  - en: `'Tools'`, `'Matrisa 3D: how a matrix changes space'`, `'This part is being built. You will type the numbers of a matrix and see how space changes: the cube stretches, turns or goes flat.'`

- [ ] **Step 1: Write the failing tests** in `tests/e2e/navigation.spec.ts`:

```ts
test('opens Kesik 3D first, and Matrisa 3D from the menu', async ({ page }) => {
  await page.goto('/');
  await expect(point(page, 'P')).toBeVisible();
  await page.getByRole('link', { name: 'Matrisa 3D' }).click();
  await expect(page).toHaveURL(/#matrisa$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Matrisa 3D');
  await expect(page).toHaveTitle(/^Matrisa 3D/);
  await page.goBack();
  await expect(point(page, 'P')).toBeVisible();
});
test('opens the address it is given and remembers the last tool', async ({ page }) => {
  await page.goto('/#matrisa');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Matrisa 3D');
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Matrisa 3D');
  await page.goto('/#abc');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Matrisa 3D');
});
test('the menu works when storage is blocked', async ({ page }) => {
  // same init script as in language.spec.ts
  await page.goto('/');
  await page.getByRole('link', { name: 'Matrisa 3D' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Matrisa 3D');
});
```

- [ ] **Step 2:** `npx playwright test navigation` → FAIL (no link).
- [ ] **Step 3:** Implement. The link is a plain `<a href="#matrisa">`; `useTool` reacts to `hashchange`, so Back works without extra code.
- [ ] **Step 4:** `npm run typecheck && npx playwright test navigation language` → PASS (the Russian title test still finds "рассеки тело").

### Task 3: One header for both tools

**Files:**
- Create: `src/presentation/molecules/ToolMenu.tsx`, `src/presentation/organisms/SiteHeader.tsx`
- Modify: `src/presentation/pages/HomePage.tsx`, `src/presentation/pages/MatrixPage.tsx`, `src/presentation/styles/base.css`
- Test: `tests/e2e/navigation.spec.ts`, `tests/e2e/language.spec.ts`

**Interfaces:**
- Consumes: Tasks 1–2.
- Produces:
  - `ToolMenu({ label, current }: { label: string; current: Tool })` — `<nav aria-label={label}>` with one `<a href="#…">` per tool; the current one has `aria-current="page"` and the underline used for the selected language.
  - `SiteHeader({ tool }: { tool: Tool })` — `<header>`: brand `Math 3D`, `ToolMenu`, `LanguageSwitcher`. Replaces the header inside `HomePage`.
- Layout: one row when it fits; otherwise brand and languages on the first row, menu on the second. Links at least 44 px high.

- [ ] **Step 1: Write the failing tests**

```ts
test('the menu is reachable by keyboard and says where you are', async ({ page }) => {
  await page.goto('/#matrisa');
  const current = page.getByRole('link', { name: 'Matrisa 3D' });
  await expect(current).toHaveAttribute('aria-current', 'page');
  await page.getByRole('link', { name: 'Kesik 3D' }).focus();
  await page.keyboard.press('Enter');
  await expect(point(page, 'P')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Kesik 3D' })).toHaveAttribute('aria-current', 'page');
});
```
And in `language.spec.ts`, the screen test loops over `['/', '/#matrisa']` (Matrisa: no solids, no cut; check only overflow and clipping).

- [ ] **Step 2:** Run both specs → FAIL.
- [ ] **Step 3:** Implement and style.
- [ ] **Step 4:** `npm run typecheck && npm test && npm run build && npm run test:e2e` → all pass.
- [ ] **Step 5: Look.** Screenshots at 360, 720, 1280 px, tk and ru, light and dark, on both pages; compare the Kesik page with main side by side: only the header may differ.

### Task 4: Hand over

- [ ] Commit the design, this plan and the code together: `feat: menu with Kesik 3D and Matrisa 3D, at #kesik and #matrisa (#17)`.
- [ ] Push `feat/17-menu`, open a PR (Turkmen, `Closes #17`), wait for CI.
- [ ] Show the user the screenshots of both pages.
