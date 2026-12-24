# Aýlanma jisimler, 3-nji ädim: ýumuşlar, çözülişler, ýumuş salgysy — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Aýlanma opens in task mode, as the other tools do. A seeded task of one of four kinds asks a question with four choices and hides the section until the guess. After the guess it shows the cut, the verdict, why, and a worked solution. A link carries the task. "Erkin" is the free mode built in steps 1–2.

**Architecture:** The same pattern as Yzygiderlik:
- `application/roundTask.ts` makes tasks from a `Random`;
- `application/solution/roundSolution.ts` makes `Step`s;
- `GuessPanel` shows question, choices, verdict and solution;
- `nextSeeded` interleaves the kinds;
- `taskAddress` and `sharedSeed('aylanma')` carry the link.

Before the guess, the 3D scene and the side view hide the cut, and the readout and the true shape are not shown.

**Tech Stack:** React 19, TypeScript strict, Vitest, Playwright. No new packages.

**Spec:** `docs/superpowers/specs/2026-12-23-aylanma-jisimler-design.md` (§4 points 3–4, §5, §6, §7 tests, §8 step 3).

## Global Constraints

- Work on `main`. Commit with `git -c user.email=281608528+eliotlastdance00-art@users.noreply.github.com commit`, English conventional message, no co-author line.
- Before each commit, run `npm run typecheck`, `npx vitest run`, `npm run build` and `npx playwright test`, with my own preview server closed first.
- Before the push, take screenshots on a phone and on desktop, in light and dark themes, before and after a guess. Then push, wait for CI and Pages to be green, check the live page and update Obsidian.
- Sizes are whole centimetres from 2 to 20. Plane height moves in steps of 0.5 cm. Tilts are whole degrees, except the parabola task, which uses exactly γ = 45° on a cone with r = h.
- Answers are exact. Lengths are integers from Pythagorean triples with R ≤ 20: (5, 3, 4), (5, 4, 3), (10, 6, 8), (10, 8, 6), (13, 5, 12), (13, 12, 5), (15, 9, 12), (15, 12, 9), (17, 8, 15), (17, 15, 8), (20, 12, 16), (20, 16, 12), written as (R, d, r). Areas are integer multiples of π.
- Four choices per task, all different, in shuffled order.
- The AI tutor is not in this step. `GuessPanel` gets an optional `tool`, and the Tutor shows only when it is given. Aýlanma passes it in step 4, after the server knows the tool.
- Every text in tk, ru and en. Terms as in spec §3.

## Review Focus

1. **A task's own plane through the cone apex, or touching only** (a degenerate section). Never generated: the independent check over 2000 seeds asserts `sectionOf(task).area > 0`. Pinned in Task 1.
2. **Switching to "Erkin" before guessing and coming back.** The task and its hidden state must stay, with no answer shown. Pinned in Task 3 e2e.
3. **A link with a broken or foreign seed** (`#aylanma?task=zzzzzzzz`). It falls back to a new task without an error, as the other tools do. Pinned in Task 3 e2e.
4. **Distractors equal to the answer.** By hand, all 12 triples give four different lengths (for example (5, 4, 3) gives 3, 1, 4 and 5). The test checks this over every seed and does not rely on that working by hand. Pinned in Task 1.
5. **Before the guess nothing gives the answer away:** no `polygon.cut`, no chord in the side view, no readout and no true shape. The share link only names the seed. Pinned in Task 3 e2e.

---

### Task 1: Round tasks, checked another way

**Files:**
- Create: `src/application/roundTask.ts`
- Test: `src/application/roundTask.test.ts`

**Interfaces:**
- Consumes: `RoundSolid`, `RoundPlane`, `SectionKind`, `sectionOf`, `gammaOf` from `domain/roundSolids`; `Random` from `application/seed`.
- Produces:
  ```ts
  export const ROUND_QUESTIONS = ['coneCurve', 'sphereRadius', 'sectionArea', 'cylinderShape'] as const;
  export type RoundQuestion = (typeof ROUND_QUESTIONS)[number];
  export type RoundChoice =
    | { kind: 'curve'; value: 'circle' | 'ellipse' | 'parabola' | 'hyperbola' }
    | { kind: 'shape'; value: 'circle' | 'ellipse' | 'ellipsePart' | 'rectangle' }
    | { kind: 'length'; value: number }                    // cm
    | { kind: 'area'; value: number; withPi: boolean };   // value·π cm², or value cm² when withPi is false
  export interface RoundTask {
    question: RoundQuestion;
    solid: RoundSolid;
    plane: RoundPlane;
    options: readonly RoundChoice[];
    correct: number;
  }
  export function newRoundTask(random: Random): RoundTask;
  /** The family of the curve on the cone's side: ellipsePart counts as ellipse. */
  export function curveOf(kind: SectionKind): 'circle' | 'ellipse' | 'parabola' | 'hyperbola' | null;
  ```
- The rules (spec §6):
  - **coneCurve.** The answer is ellipse with weight 3/8, hyperbola 3/8, parabola 1/8 and circle 1/8.
    - Ellipse: r from 2 to 10, h from 2 to 20, γ ≥ 10°, θ a whole degree from 5 up to γ − 5.
    - Hyperbola: γ ≤ 80°, θ a whole degree from γ + 5 up to 85.
    - Parabola: r = h from 3 to 12, θ = 45 exactly.
    - Circle: θ = 0.
    - `at` is drawn in steps of 0.5 from 0.5 to h − 0.5.
    - The options are the four curves in a fixed order: circle, ellipse, parabola, hyperbola.
  - **sphereRadius.** A triple from the Global Constraints, with d's sign drawn (`at = R + d` or `R − d`). Choices: r, R − |d|, |d| and R. When two are equal, use r + 1, then r − 1, until all four differ.
  - **sectionArea.** Half sphere and half cylinder.
    - Sphere: a triple, correct `{ value: r², withPi: true }`. Distractors: `{ r², false }`, `{ (R − |d|)², true }`, `{ r, true }`.
    - Cylinder: r from 2 to 5, h = min(20, ⌈3.47·r⌉ + 1), θ = 60, at = h/2, a whole ellipse. Correct `{ 2r², true }`. Distractors: `{ r², true }` (cos left out), `{ 2r, true }` (r in place of r²), `{ 2r², false }` (π left out).
  - **cylinderShape.** The answer is drawn evenly from circle, ellipse, ellipsePart and rectangle.
    - Circle: θ = 0.
    - Ellipse: θ from 10 to 70, keeping only draws where the ellipse fits, i.e. at − r·tg θ ≥ 0 and at + r·tg θ ≤ h.
    - Ellipse part: the same θ range, keeping only draws where it does not fit.
    - Rectangle: θ = 90 and an axis distance from 0 to r − 0.5.
    - The options are the four shapes in a fixed order.

- [ ] **Step 1: Write the failing tests.**
  - 2000 seeds via `seeded(i)`, a different check for each kind, all written in the test without calling the module's own helpers:
    - `coneCurve`: the expected curve from θ against `Math.atan2(h, r)` in degrees (θ = 0 is circle, equal within 1e-9 is parabola). Equal to the chosen option.
    - `sphereRadius`: the chosen option's value equals √(R² − (at − R)²), and that is an integer.
    - `sectionArea`: the value is (R² − d²) for the sphere, or r²/cos 60° for the cylinder, within 1e-9, and `withPi` is true.
    - `cylinderShape`: the expected shape from θ (0 is circle, 90 is rectangle) and the reach test at ± r·tg θ against 0 and h.
    - For every task: `sectionOf(task.solid, task.plane).area > 0`; four options, all different (compared as JSON); `correct` from 0 to 3; sizes within 2–20; `at` inside `planeRange`.
  - Every kind appears in 2000 seeds, at least 300 times each.
  - The same seed gives the same task, compared with `toEqual`.
- [ ] **Step 2: Run** `npx vitest run src/application/roundTask`. Expected: FAIL, module not found.
- [ ] **Step 3: Implement.** Pick the kind with `Math.floor(random() * 4)`. Shuffle the area and length choices with `random`, and keep the index of the correct one.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `feat(aylanma): four kinds of task, each checked another way over 2000 seeds`.

---

### Task 2: Worked solutions and the task texts

**Files:**
- Create: `src/application/solution/roundSolution.ts`.
- Modify:
  - `src/application/solution/step.ts`: the new `StepName`s;
  - `src/i18n/messages.ts` and the three locales: `solution.steps.*` and the `round.task` block;
  - `src/i18n/i18n.test.ts`.
- Test: `src/application/solution/solution.test.ts`, where a `describe('round')` block is added.

**Interfaces:**
- Consumes: `RoundTask` from Task 1; `step`, `num` from `step.ts`.
- Produces:
  - `roundSolution(task: RoundTask): Step[]`.
  - New `StepName`s:
    - `'roundGamma'`: γ = arctg(h/r) = …°;
    - `'roundCompare'`: θ against γ, and the curve;
    - `'roundRight'`: r² = R² − d² = …;
    - `'roundRoot'`: r = √… = …;
    - `'roundCircleArea'`: S = πr² = …π;
    - `'roundAxes'`: b = r, a = r / cos θ = …;
    - `'roundEllipseArea'`: S = πab = …π;
    - `'roundReach'`: the heights at − r·tg θ … at + r·tg θ against 0 and h;
    - `'roundLevel'`: θ = 0, a level plane gives a circle;
    - `'roundUpright'`: the plane is parallel to the axis and gives a rectangle.
  - `Messages['round']['task']`:
    - `{ given: (solid: string) => string; ask: Record<RoundQuestion, string>; how: string; shapes: Record<'circle' | 'ellipse' | 'ellipsePart' | 'rectangle', string>; curves: Record<'circle' | 'ellipse' | 'parabola' | 'hyperbola', string>; length: (value: string) => string; area: (value: string, withPi: boolean) => string; why: Record<RoundQuestion, (…) => string> }`.
    - `given` describes the solid and the plane in words. For example, tk: `Konus: r = 4 sm, h = 8 sm. Tekizlik esas bilen 30° burç düzýär we oky 3 sm beýiklikde kesýär.` The sphere version names d, and the upright plane names its distance from the axis.
    - tk `ask`:
      - coneCurve 'Konusyň gapdal üstünde haýsy egri emele geler?'
      - sphereRadius 'Kesigiň radiusy näçe?'
      - sectionArea 'Kesigiň meýdany näçe?'
      - cylinderShape 'Silindriň kesigi nähili şekil bolar?'
    - `how`: 'Ilki çakla: kesik açylandan soň görersiň.'
- [ ] **Step 1: Write the failing tests.**
  - For each kind, one fixed task built by hand, not by a seed, with its expected step names and working:
    - cone 4 × 8, θ 30 gives `['roundGamma', 'roundCompare']`, and the first step's working contains `63.4`;
    - sphere (13, −5, 12) gives `['roundRight', 'roundRoot']`, and the last working ends with `= 12`;
    - cylinder r 3, θ 60 area gives `['roundAxes', 'roundEllipseArea']`, ending in `18π`;
    - cylinderShape ellipsePart gives `['roundReach']`.
  - The language test covers every new text, through the existing `Object.entries` sweep and calls to the functions.
- [ ] **Step 2: Run** `npx vitest run src/application/solution src/i18n`. Expected: FAIL.
- [ ] **Step 3: Implement.** Write decimals with a point and one decimal place, as the other solutions do. The page puts in the language's own decimal mark.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `feat(aylanma): worked solutions and task texts in three languages`.

---

### Task 3: Task mode on the page, with a link

**Files:**
- Create: `src/presentation/organisms/RoundTaskPanel.tsx`.
- Modify:
  - `src/presentation/organisms/GuessPanel.tsx`: optional `tool`, so no Tutor is shown without it;
  - `src/presentation/pages/useRoundModel.ts`: `mode`, `task`, `seed`, `guess`, `answer`, `newTask`, plus free mode starting from the task's solid and plane;
  - `src/presentation/pages/RoundPage.tsx`;
  - `src/presentation/scene/RoundScene.tsx` and `src/presentation/organisms/RoundSideView.tsx`: a `hidden` prop that leaves out the cut and the chord;
  - `src/presentation/styles/base.css`.
- Test: `tests/e2e/roundTask.spec.ts`; the existing `tests/e2e/round.spec.ts` gets a `beforeEach` click on "Erkin".

**Interfaces:**
- Consumes:
  - `newRoundTask`, `RoundTask`, `curveOf` (Task 1);
  - `roundSolution` and `m.round.task` (Task 2);
  - `nextSeeded`, `seeded`, `sharedSeed('aylanma')`, `forgetSharedTask`, `taskAddress`, `ShareTask`, `ModeSwitch`, `MODES`.
- Produces: `RoundTaskPanel({ task, guess, onGuess, onNewTask })`. It wraps `GuessPanel` with `given={m.round.task.given(...)}`, the four option texts, `solution={roundSolution(task)}` and `explanation`.

- [ ] **Step 1: Write the failing e2e tests** in `roundTask.spec.ts`:
  - `#aylanma` opens with "Ýumuş" pressed, a question, four choice buttons, no `polygon.cut`, no `.round-side .chord`, no `.round-result` and no true-shape image.
  - Pressing a choice shows the verdict heading ("Dogry" or "Ýalňyş", whichever the existing messages say), the solution and the cut (`polygon.cut` count 1).
  - "Täze ýumuş" gives another task and hides the cut again.
  - "Erkin" then "Ýumuş" before guessing: the same question, still hidden.
  - "Ýumşuň salgysyny göçür" shows the address field or a copied message. Opening that address in a new page shows the same `given` text.
  - `#aylanma?task=zzzzzzzz` opens a task with no console error, and the address loses the query.
  - The existing `round.spec.ts` tests run in "Erkin" and still pass.
- [ ] **Step 2: Run** `npx playwright test roundTask round`. Expected: the new tests FAIL.
- [ ] **Step 3: Implement.**
  - In task mode, `main` shows `h1`, `ModeSwitch`, `RoundTaskPanel` and `ShareTask`, and the free controls are hidden.
  - After the guess, `.round-result` and `.round-views` are shown for the task's section.
  - Free mode starts from the task's solid and plane, the way Yzygiderlik's free mode goes on from its task.
- [ ] **Step 4: Run** the full checks. Take the screenshots: phone and desktop, light and dark, before and after a guess, for a cone task and a sphere task. Expected: all PASS, and before the guess nothing in the screenshot gives away the answer.
- [ ] **Step 5: Commit** `feat(aylanma): tasks with a guess, a worked solution and a link`. Push, wait for CI and Pages to be green, check the live page, and update Obsidian.
