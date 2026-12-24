# Aýlanma jisimler, 4-nji ädim: kesgitlemeler, ýumuş kagyzy, AI mugallym — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** This step makes Aýlanma complete like the other five tools. It adds definition cards with book pages, a printable task and answer sheet for the cut on show, and the AI tutor under its tasks.

**Architecture:** Every part reuses what the other tools have:
- `CARDS` and `m.theory.cards` with the `Theory` organism;
- `Worksheets` with `Sheet`, fed by an application function that chooses the sheet's questions;
- the tutor Worker's `TOOLS` and `TOPICS`, with `GuessPanel`'s `tool` prop.

The home page is already done: its sixth row and picture came in step 1. It gets no task here.

**Tech Stack:** React 19, TypeScript strict, Vitest, Playwright, Cloudflare Worker (wrangler).

**Spec:** `docs/superpowers/specs/2026-12-23-aylanma-jisimler-design.md` (§2 goals, §3 terms, §5 maths, §7 structure, §8 step 4).

## Global Constraints

- Work on `main`. Commit with `git -c user.email=281608528+eliotlastdance00-art@users.noreply.github.com commit`, with an English conventional message and no co-author line. Close my own preview server before Playwright.
- Before each commit, run `npm run typecheck`, `npx vitest run`, `npm run build` and `npx playwright test`.
- Before the push, take screenshots: phone and desktop, light and dark, of the cards and the sheet. Then push, wait for CI and Pages to be green, check the live page and update Obsidian.
- Every claim on a card has a source. Book cards quote Şadurdyýew [1] at the PDF page the spec names, after reading that page. If a page does not say it, the card says "anyk däl" or is dropped; it is never guessed. A consequence card argues its point on the card and names no book.
- Every text exists in tk, ru and en, using the terms of spec §3.
- Paper is ink on white in both themes. Everything drawn on a sheet takes its colour from attributes, not from the page's CSS.
- The Cloudflare token is in `~/.config/math3d-cf-token`. Read it only into the environment of the deploy command. Never print it and never write it to a file.

## Review Focus

1. **A sheet opened in the dark theme.** The paper's side view must stay dark ink on white. Task 2 Step 1 has a dark-scheme test that checks the computed colours of the drawing.
2. **A saved PNG of the sheet.** The side view is drawn with `<path>`, which `savePicture` cannot paint yet. Task 2 teaches it `path`, and the save test compares the picture with the page (`inkAlone`).
3. **Free-mode cuts with no measures.** A cut through the apex (point, segment, triangle) or a plane that misses the solid must give a sheet that asks only for the kind. A unit test in Task 2 checks the questions for every `SectionKind`.
4. **Tutor order.** If the site sends `tool: 'aylanma'` before the Worker knows it, the Worker answers 400 and students see an error. Task 3 deploys the Worker and checks it live before the site change is pushed.
5. **Long Russian texts.** They must not run off the sheet or over the drawing. The every-language overflow test in Task 2 covers this, as `surfaceSheet.spec` does for Funksiýa.

---

### Task 1: Definition cards

**Files:**
- Modify:
  - `src/presentation/text/theory.ts`: `CARDS.aylanma`;
  - `src/i18n/locales/{tk,ru,en}.ts`: `theory.cards.aylanma`;
  - `src/presentation/pages/RoundPage.tsx`: `<Theory tool="aylanma" />` at the end of `main`.
- Test: `src/presentation/text/theory.test.ts` (existing sweep) and `tests/e2e/round.spec.ts`.

**Interfaces:**
- Consumes: `CardSource`, `BOOKS.shadurdyyew`.
- Produces: four cards, in this order:
  1. `definition`, the solids of revolution: cylinder, cone, sphere, generator, axis. Source: shadurdyyew, `'124–126'`.
  2. `definition`, the conic sections: a circle, an ellipse, a parabola or a hyperbola is what a plane cuts from a cone. Source: shadurdyyew, `'86'`.
  3. `theorem`, the section of a sphere: a circle with r = √(R² − d²). Source: shadurdyyew, `'137–138'`.
  4. `consequence`, θ against γ decides the curve. Formula line: `θ < γ: ellips · θ = γ: parabola · θ > γ: giperbola`, in each language. Text: a plane that is less steep than the generators meets every generator, so the curve closes; at θ = γ it runs along one generator; when steeper, it misses some.

- [ ] **Step 1: Read the sources.** Read pages 84, 86, 124–127 and 137–138 of [1] (<https://kitaphana.net/book/577>) through the web-fetch agent. Note what each page says, word for word, for cards 1–3.
  - Expected: each card's claim is on its page. Where one is not, rule on it in the ledger: change the page, drop the card, or write "anyk däl".
- [ ] **Step 2: Write the failing test.** In `round.spec.ts`, free mode: the section "Kesgitlemeler we teoremalar" has 4 `article.card` elements, and the third card's source text contains `sah. 137–138`.
- [ ] **Step 3: Run** `npx playwright test round.spec`. Expected: FAIL, 0 cards.
- [ ] **Step 4: Implement** the cards in `CARDS` and the three locales. The Turkmen wording follows the book; ru and en translate it with the terms of spec §3.
- [ ] **Step 5: Run** `npx vitest run src/presentation/text src/i18n` and `npx playwright test round.spec`. Expected: PASS.
- [ ] **Step 6: Commit** `feat(aylanma): definitions and theorems with their book pages`.

### Task 2: The task and answer sheet

**Files:**
- Create:
  - `src/application/roundSheet.ts` and `src/application/roundSheet.test.ts`;
  - `src/presentation/text/roundText.ts`, which moves `givenText` here from `RoundTaskPanel`;
  - `src/presentation/worksheet/RoundSheets.tsx`;
  - `tests/e2e/roundSheet.spec.ts`.
- Modify:
  - `src/presentation/worksheet/savePicture.ts`: paint `path`;
  - `src/presentation/organisms/RoundTaskPanel.tsx`: use `givenText`;
  - `src/presentation/pages/RoundPage.tsx`: the sheet link and `<Worksheets>` after the page, as on `SurfacePage`;
  - `src/i18n/messages.ts` and the three locales: the `round.sheet` texts. The `rule` texts take γ with its sign, so the sheet and the page write "γ ≈ 54°" rather than "= 54°" for 53,97°.

**Interfaces:**
- Consumes: `sectionOf`, `sideView`, `layoutShape`, `Sheet`, `COLUMN`, `SIZE`, `INK`, `Worksheets`, `m.round.task.solid` and `m.round.task.plane`.
- Produces:
  ```ts
  // application/roundSheet.ts
  export type RoundSheetQuestion = 'gamma' | 'kind' | 'radius' | 'axes' | 'area';
  /** gamma for a cone whose cut has a curve; radius for a circle, axes for a whole ellipse; area when it is a multiple of π. */
  export function sheetQuestions(solid: RoundSolid, section: RoundSection): RoundSheetQuestion[];
  // presentation/text/roundText.ts
  export function givenText(t: Messages['round'], n: (x: number) => string, solid: RoundSolid, plane: RoundPlane): string;
  // presentation/worksheet/RoundSheets.tsx
  export function RoundTaskSheet(props: { ref: Ref<SVGSVGElement>; solid: RoundSolid; plane: RoundPlane; section: RoundSection }): JSX.Element;
  export function RoundAnswerSheet(props: same): JSX.Element;
  ```
  `m.round.sheet`:
  ```ts
  { about: string; ask: Record<RoundSheetQuestion, string>; gammaIs: (gamma: string) => string }
  ```
  The answers reuse `readout`, `radius`, `axes`, `area` and `rule`.
- The layout, my call:
  - The left square holds the side view, `translate(8 130)`, scaled to `SIZE`.
  - The task sheet draws no chord and no γ.
  - The answer sheet draws the chord in red and marks γ. It puts the true shape in the right column below the sentences, but only if at least 80 units are left. Otherwise the shape is left out.
  - Every stroke and fill is an attribute, using INK, `#dddddd` for the solid and `#d62839` for the cut.

- [ ] **Step 1: Write the failing tests.**
  - `roundSheet.test.ts`, one expectation per kind:
    - the default cone ellipse gives `['gamma','kind','axes','area']`;
    - a cone parabola gives `['gamma','kind']`;
    - a cone through the apex (triangle, point, segment) gives `['kind']`;
    - a plane that misses gives `['kind']`;
    - a sphere gives `['kind','radius','area']`;
    - a cylinder ellipsePart and a rectangle give `['kind']`.
  - `roundSheet.spec.ts`, modelled on `surfaceSheet.spec.ts`:
    - In free mode the task sheet's `aria-label` holds `Konus: r = 4 sm, h = 8 sm.` and the four questions, but no answer text such as "ellips".
    - The answer sheet holds `Kesik ellips.` and `S ≈ 25,8 sm²`.
    - In task mode the sheet holds the task's given text.
    - In the dark scheme, every `path`, `line` and `polygon` in the sheet has a computed stroke or fill from the attribute set.
    - At deviceScaleFactor 2.5, the saved `aylanma-yumus.png` and `aylanma-jogap.png` have `inkAlone` < 10.
    - In tk, ru and en, for the cone, the cylinder and the sphere, no text runs off the paper or over the drawing.
- [ ] **Step 2: Run** `npx vitest run src/application/roundSheet` and `npx playwright test roundSheet`. Expected: FAIL.
- [ ] **Step 3: Implement.** In `savePicture`:
  - add `path` to the selector;
  - in `outlineOf`, return `new Path2D(element.getAttribute('d') ?? '')` for an `SVGPathElement`.
- [ ] **Step 4: Run** the two commands above, plus `npx playwright test worksheet surfaceSheet chanceSheet`. Expected: PASS, and the other sheets do not change.
- [ ] **Step 5: Commit** `feat(aylanma): a task and answer sheet of the cut on show`.

### Task 3: The AI tutor

**Files:**
- Modify:
  - `worker/src/request.ts`: `TOOLS` gets `'aylanma'` last;
  - `worker/src/prompt.ts`: `TOPICS.aylanma = 'plane sections of solids of revolution (cylinder, cone, sphere): the conic sections, the plane's tilt θ against the cone's γ, the radius and area of a section'`;
  - `worker/src/worker.test.ts`;
  - `src/presentation/organisms/RoundTaskPanel.tsx`: `tool="aylanma"`;
  - `tests/e2e/tutor.spec.ts`: `'aylanma'` in the every-tool loop;
  - `tests/e2e/roundTask.spec.ts`: no longer expects that there is no tutor.

- [ ] **Step 1: Write the failing tests.**
  - In `worker.test.ts`, a request with `tool: 'aylanma'` is accepted, and the system prompt contains `solids of revolution`.
  - In `tutor.spec.ts`, the loop opens `#aylanma`, guesses, and finds the tutor. The request it sends has `tool: 'aylanma'`, and its task text holds the given text.
- [ ] **Step 2: Run** `npx vitest run worker` and `npx playwright test tutor`. Expected: FAIL.
- [ ] **Step 3: Implement** the Worker change. Run `npx vitest run worker`. Expected: PASS.
- [ ] **Step 4: Deploy the Worker before the site.** Run `cd worker && CLOUDFLARE_API_TOKEN="$(cat ~/.config/math3d-cf-token)" npx wrangler deploy`.
  - Then POST one `aylanma` request to `/tutor`, with the site's `Origin`.
  - Expected: 200 with `{"text": …}`, or the daily-limit message. It must not be 400.
- [ ] **Step 5: Implement** the site change. Run `npx playwright test tutor roundTask`. Expected: PASS.
- [ ] **Step 6: Commit** `feat(aylanma): the AI tutor under its tasks`. Then run the full checks, take the screenshots, push, wait for CI and Pages, check live that a guess's tutor answers in Turkmen, and update Obsidian.

## Not in this step

- `worker/eval/requests.json` gets no Aýlanma case. Running the eval spends the daily allocation, and no model choice hangs on it. It can be captured later with `worker/eval/capture.mjs`.
