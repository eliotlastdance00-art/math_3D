# Step 1: project base — implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps 2–7 of the spec get their own plan when each one starts.

**Goal:** an empty but working app: it builds, is tested in CI, and speaks Turkmen, Russian and English.

**Architecture:** `src/i18n` holds typed messages and a React provider. `src/presentation` holds the page (atomic design). `src/domain` and `src/application` arrive in step 2 and 4; their import rules are enforced from now on by a test.

**Tech stack:** React 19, Vite 8, TypeScript 6, Vitest 5, Playwright 1.66.

**Spec:** `docs/superpowers/specs/2026-12-17-kesik-3d-design.md`

## Global constraints

- Only packages the owner approved, plus their type packages and the Vite React plugin. three.js is added in step 3, when it is used.
- Default language `tk`. Messages are whole sentences, never joined from parts.
- Decimal mark: comma in `tk` and `ru`, point in `en`. Do not use `Intl` for `tk`.
- `domain` imports no packages; `application` imports only `domain`.
- No requests to other hosts: the font is served by the app.
- No sideways scroll at 360 px. Reduced motion respected. Light and dark.

## Review focus

1. Saved language is unknown or damaged → Turkmen (Task 1).
2. `localStorage` throws (blocked cookies) → the app opens and switches language (Tasks 1, 2).
3. A number such as −0.04 rounds to zero → `0`, never `-0` (Task 1).
4. Long Russian words at 360 px → no overflow (Task 2).
5. A screen reader must hear the new language → `<html lang>` follows the switch (Task 2).

### Task 1: typed languages

**Files:** create `package.json`, `tsconfig.json`, `vite.config.ts`, `.nvmrc`, `.gitignore`, `src/i18n/{language,format,messages}.ts`, `src/i18n/locales/{tk,ru,en}.ts`; test `src/i18n/i18n.test.ts`, `tests/architecture.test.ts`.

**Produces:**
- `LANGUAGES: readonly ['tk','ru','en']`, `type Language`, `DEFAULT_LANGUAGE`
- `loadLanguage(storage: () => Storage): Language`, `saveLanguage(storage: () => Storage, language: Language): void`
- `formatNumber(value: number, language: Language): string` — at most one decimal
- `interface Messages`, `messages: Record<Language, Messages>`
- `importViolations(path: string, source: string): string[]` (test helper)

- [x] Write the tests: `46.765 → '46,8'` (tk, ru), `'46.8'` (en); `23 → '23'`; `-0.04 → '0'`; unknown saved value → `tk`; throwing storage → `tk` and no throw on save; no empty message in any language; import rules reject `react` in `domain` and `presentation` in `application`.
- [x] `npm test` fails: modules missing.
- [x] Implement; `npm test` and `npm run typecheck` pass.
- [x] Commit.

### Task 2: the page, in three languages

**Files:** create `index.html`, `public/fonts/*`, `public/mark.svg`, `src/main.tsx`, `src/i18n/I18nProvider.tsx`, `src/presentation/{atoms/ToggleButton,molecules/LanguageSwitcher,pages/HomePage}.tsx`, `src/presentation/styles/{tokens,base}.css`, `playwright.config.ts`; test `tests/e2e/language.spec.ts`.

**Consumes:** everything Task 1 produces. **Produces:** `useI18n(): { language, setLanguage, m, n }`.

- [x] Write the browser tests: opens in Turkmen; RU changes the text, title and `<html lang>` and survives a reload; works when `localStorage` throws; keyboard can switch; no overflow at 360 px in any language; no request leaves the host.
- [x] `npm run test:e2e` fails, then implement, then passes.
- [x] Look at screenshots: 360 and 1280 px, light and dark.
- [x] Commit.

### Task 3: CI

**Files:** create `.github/workflows/ci.yml`; modify `README.md`.

- [x] On pull requests and `main`: `npm ci`, typecheck, unit tests, build, browser tests.
- [ ] Push, open the PR, wait for a green run.
