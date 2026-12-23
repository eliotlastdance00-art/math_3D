# Aýlanma jisimler, 1-nji ädim: matematika, gapdaldan görnüş, hakyky şekil (erkin tertip) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A sixth tool at `#aylanma` where a student picks a cylinder, cone or sphere, tilts and moves a cutting plane with two sliders, and sees the side view (with θ and γ), the section's true shape, its name and its area. No 3D, no tasks yet.

**Architecture:** Pure maths in `src/domain/roundSolids.ts`. The solid's axis is y, its base is at y = 0, and the plane always contains the z direction, so the whole picture is symmetric about z = 0 and the side view is the meridian plane z = 0. Inside the plane, coordinates (s, t) are used: s runs along the tilt and t along z. The section is the region |t| ≤ f(s), where f(s)² = g(s) = ρ(y(s))² − x(s)², a quadratic in s for all three solids. The page follows the other tools: the stage on the left holds the side view, `main` on the right holds the controls and the true shape.

**Tech Stack:** React 19, TypeScript strict (`exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`), Vite 8, Vitest, Playwright. No new packages.

**Spec:** `docs/superpowers/specs/2026-12-23-aylanma-jisimler-design.md` (sections 3, 4, 5, 8 step 1, 10).

## Global Constraints

- Work on `main`, no issues or PRs (the user's standing rule, overrides branching). Commit with `git -c user.email=281608528+eliotlastdance00-art@users.noreply.github.com commit`, English conventional message, no co-author line.
- Before every commit: `npm run typecheck`, `npx vitest run`, `npm run build`, `npx playwright test`. Before the final push: a screenshot check on phone and desktop in light and dark themes.
- After the last task: push over HTTPS, wait for CI and Pages to be green, open the live `#aylanma` and confirm.
- Layers: `domain` imports only `domain`; `application` only `application` and `domain` (`tests/architecture.test.ts`).
- Every text exists in tk, ru and en (the `Messages` type enforces this). Terms as in spec §3: silindr, konus, şar, emele getiriji, ok, depe, esas, ellips, parabola, giperbola.
- Sizes are whole centimetres 2–20: reuse `parseSize` and `SIZE_LIMITS` from `src/application/sizes.ts`.
- Numbers on screen use `formatNumber` (one decimal, the language's decimal mark).
- Hash `#aylanma`. Menu name: tk "Aýlanma", ru "Тела вращения", en "Solids of revolution".
- Tilt θ: 0°–90°, step 1°. Plane height: 0 to h, step 0.5 cm. At θ = 90° the second slider becomes the distance from the axis, 0 to r, step 0.5. Sphere: only d, from −R to R, step 0.5.
- Parabola snap: when |θ − γ| ≤ 0.5°, the tilt used is exactly γ.
- Default state: cone, r = 4, h = 8, θ = 30°, height 3 cm.

## Review Focus

1. Six tool links in the site header on a 360 px phone: they must not overflow or overlap. Pinned by the phone test in Task 3.
2. Switching the solid, or a size, while a slider sits at an extreme (θ = 90°, height = h, sphere d = ±R): the plane value must clamp into the new range, and the page must not show "none" for a value the slider cannot reach. Pinned in Task 4 (`clampPlane` test and e2e).
3. θ = 90° on a cone with offset 0: the plane goes through the apex and the section is a triangle, not a hyperbola. Pinned in Task 1.
4. Floating-point "nearly integer" areas: an 18π section must read "18π", not "18,0000001π" or nothing. Pinned in Task 1 (`piTimes`) and Task 4 (text).
5. Typing a size outside 2–20 must not change the solid and must show the size hint, as in Kesik. Pinned in Task 4 e2e.

---

### Task 1: Domain maths of round solids and their plane sections

**Files:**
- Create: `src/domain/roundSolids.ts`
- Test: `src/domain/roundSolids.test.ts`

**Interfaces:**
- Produces:
  ```ts
  export type RoundKind = 'cylinder' | 'cone' | 'sphere';
  export type RoundSolid =
    | { kind: 'cylinder'; r: number; h: number }
    | { kind: 'cone'; r: number; h: number }
    | { kind: 'sphere'; R: number };
  /** tilt: degrees from the base, 0–90. at: where the plane meets the axis (height, cm) for tilt < 90;
   *  distance from the axis for tilt = 90. For the sphere tilt is 0 and at = R + d. */
  export interface RoundPlane { tilt: number; at: number }
  export type SectionKind =
    | 'none' | 'point' | 'segment' | 'circle' | 'ellipse' | 'ellipsePart'
    | 'parabola' | 'hyperbola' | 'triangle' | 'rectangle';
  export interface PlanePoint { s: number; t: number }
  export interface RoundSection {
    kind: SectionKind;
    /** Closed outline in plane coordinates, cm; empty for 'none'. */
    outline: readonly PlanePoint[];
    /** cm² (0 for none/point/segment). */
    area: number;
    /** area / π, only for a whole circle or whole ellipse; otherwise null. */
    piTimes: number | null;
    /** Half-lengths along s and across (t), only for a whole circle or ellipse. */
    axes: { along: number; across: number } | null;
  }
  export function gammaOf(solid: RoundSolid): number | null;          // degrees, atan(h/r) for the cone, null otherwise
  export function snapTilt(tilt: number, solid: RoundSolid): number; // exact γ when |tilt − γ| ≤ 0.5
  export function planeRange(solid: RoundSolid, tilt: number): { min: number; max: number }; // range of `at`
  export function sphereAt(R: number, d: number): number;            // R + d
  export function toSpace(plane: RoundPlane, p: PlanePoint): Vec3;  // from ./vector
  export function sectionOf(solid: RoundSolid, plane: RoundPlane): RoundSection;
  ```

- [ ] **Step 1: Write the failing tests** in `src/domain/roundSolids.test.ts`.

```ts
const cone = { kind: 'cone', r: 4, h: 8 } as const;
it('γ of the 4 × 8 cone is atan 2', () => expect(gammaOf(cone)).toBeCloseTo(63.4349, 4));
it('snaps 63° to γ, leaves 62° alone', () => {
  expect(snapTilt(63, cone)).toBe(gammaOf(cone));
  expect(snapTilt(62, cone)).toBe(62);
  expect(snapTilt(63, { kind: 'cylinder', r: 4, h: 8 })).toBe(63);
});
it.each([
  [0, 3, 'circle'], [30, 3, 'ellipse'], [63.43494882292201, 3, 'parabola'],
  [80, 3, 'hyperbola'], [90, 2, 'hyperbola'], [90, 0, 'triangle'], [90, 4, 'point'],
  [30, 8, 'point'], [63.43494882292201, 8, 'segment'], [80, 8, 'triangle'], [10, 0.5, 'ellipsePart'],
])('cone 4 × 8, θ = %d°, at %d → %s', (tilt, at, kind) => expect(sectionOf(cone, { tilt, at }).kind).toBe(kind));
it('default cone section: whole ellipse, a ≈ 3.149, b ≈ 2.611, area ≈ 25.833', () => {
  const s = sectionOf(cone, { tilt: 30, at: 3 });
  expect(s.axes?.along).toBeCloseTo(3.14918, 4);
  expect(s.axes?.across).toBeCloseTo(2.61116, 4);
  expect(s.area).toBeCloseTo(25.8334, 3);
});
it.each([
  [{ kind: 'cylinder', r: 3, h: 20 }, { tilt: 60, at: 10 }, 'ellipse', 18],
  [{ kind: 'cylinder', r: 3, h: 20 }, { tilt: 0, at: 5 }, 'circle', 9],
  [{ kind: 'sphere', R: 5 }, { tilt: 0, at: sphereAt(5, 3) }, 'circle', 16],
])('exact π multiple: %o %o', (solid, plane, kind, times) => {
  const s = sectionOf(solid, plane);
  expect(s.kind).toBe(kind);
  expect(s.piTimes).toBeCloseTo(times, 9);
  expect(s.area).toBeCloseTo(Math.PI * times, 6);
});
it('cylinder kinds', () => {
  const c = { kind: 'cylinder', r: 4, h: 8 } as const;
  expect(sectionOf(c, { tilt: 60, at: 4 }).kind).toBe('ellipsePart');
  expect(sectionOf(c, { tilt: 90, at: 2 }).kind).toBe('rectangle');
  expect(sectionOf(c, { tilt: 90, at: 2 }).area).toBeCloseTo(8 * 2 * Math.sqrt(12), 6);
  expect(sectionOf(c, { tilt: 90, at: 4 }).kind).toBe('segment');
});
it('sphere at d = ±R is a point', () => {
  expect(sectionOf({ kind: 'sphere', R: 5 }, { tilt: 0, at: sphereAt(5, 5) }).kind).toBe('point');
  expect(sectionOf({ kind: 'sphere', R: 5 }, { tilt: 0, at: sphereAt(5, -5) }).kind).toBe('point');
});
it('partial areas agree with a fine numeric integral to 0.05 %', /* cone 10°/0.5, cone 80°/3, cylinder 60°/4:
   compare area with ∫ 2·√max(0, g(s)) ds by 200 000-step midpoint rule written in the test */);
it('1000 random cuts: every curved outline point lies on the plane and on the surface, and the cone kind follows θ vs γ', /*
   seeded loop (simple LCG in the test): solid kind, r,h,R in 2..20, tilt in 0..90 (1° steps), at in its planeRange (0.5 steps).
   For each outline point not on a base (|y| > 1e-6 and |y − h| > 1e-6): p = toSpace(plane, point);
   |x² + z² − ρ(y)²| < 1e-6·ρmax². For the cone with at strictly inside (0, h) and tilt < 90:
   expected = tilt === 0 ? circle : tilt < γ ? ellipse|ellipsePart : tilt > γ ? hyperbola, using Math.atan2(h, r) in the test. */);
```

- [ ] **Step 2: Run** `npx vitest run src/domain/roundSolids` — Expected: FAIL, module not found.

- [ ] **Step 3: Implement `src/domain/roundSolids.ts`.**
  - Plane: in-plane direction u = (cos θ, sin θ, 0) and w = (0, 0, 1). The origin is (0, at, 0) for θ < 90 and (at, 0, 0) for θ = 90. Then `toSpace = origin + s·u + t·w`.
  - ρ(y) is r for the cylinder, r(h − y)/h for the cone and √(R² − (y − R)²) for the sphere. The y-range is 0..h, or 0..2R for the sphere.
  - g(s) = ρ(y(s))² − x(s)² is a quadratic: get its coefficients exactly, not by sampling. The s-interval is the y-range limit intersected with g ≥ 0. Inside the solid this is one interval: assert it in the tests, do not branch on it.
  - Outline: s samples with cosine spacing, `s = mid − half·cos(πk/N)` for N = 400, upper points (s, √g) then lower points reversed. Area is the shoelace of the outline, or exactly π·along·across for a whole circle or ellipse.
  - Kind order:
    - an empty interval is `none`;
    - a zero-length interval is `point`;
    - a zero width is `segment`;
    - a plane through the cone apex (at = h with θ < 90, or at = 0 with θ = 90; tolerance 1e-9) is `point` when θ < γ, `segment` when θ = γ and `triangle` when θ > γ;
    - θ = 90 on the cylinder is `rectangle`;
    - θ = 0 is `circle`;
    - otherwise use the sign of the s² coefficient, A: A < 0 is `ellipse`, or `ellipsePart` when the interval was cut by a base; |A| ≤ 1e-12 is `parabola`; A > 0 is `hyperbola`.

- [ ] **Step 4: Run** `npx vitest run src/domain/roundSolids tests/architecture` — Expected: PASS.

- [ ] **Step 5: Commit** `feat(aylanma): maths of plane sections of a cylinder, cone and sphere`.

---

### Task 2: Side-view picture (pure layout)

**Files:**
- Create: `src/presentation/scene/roundPicture.ts`
- Test: `src/presentation/scene/roundPicture.test.ts`

**Interfaces:**
- Consumes: `RoundSolid`, `RoundPlane`, `gammaOf` from Task 1; `Size`, `ScreenPoint` from `./view`.
- Produces:
  ```ts
  export interface SideView {
    /** The solid's meridian outline as SVG path data (rectangle, triangle or circle). */
    solid: string;
    /** The plane line, clipped to the box with a 12 px margin. */
    plane: { from: ScreenPoint; to: ScreenPoint };
    /** Where to draw the θ arc and its label; null for the sphere. */
    tilt: { centre: ScreenPoint; path: string; label: ScreenPoint } | null;
    /** The γ arc at the cone's right base corner; null for other solids. */
    gamma: { centre: ScreenPoint; path: string; label: ScreenPoint } | null;
  }
  export function sideView(solid: RoundSolid, plane: RoundPlane, box: Size): SideView;
  ```

- [ ] **Step 1: Write the failing tests:**
  - cone 4 × 8 in a 320 × 260 box: the solid path has 3 corners, its base is horizontal and at the bottom, and the apex is above the base midpoint;
  - the plane line for θ = 30°, at 3 has screen slope −tan 30° (y down);
  - `gamma` is non-null and `tilt` is non-null for the cone;
  - for the sphere both are null and the line is horizontal;
  - at θ = 90 the line is vertical and sits at x = centre + at·scale;
  - the scale keeps the solid inside the box with a margin of at least 24 px for r = 20, h = 2 and for r = 2, h = 20.
- [ ] **Step 2: Run** `npx vitest run src/presentation/scene/roundPicture` — Expected: FAIL.
- [ ] **Step 3: Implement.**
  - One scale for x and y, so angles look true.
  - The θ arc is drawn where the plane line meets the base line y = 0, or its extension. If that point is outside the box, draw it where the line meets the axis.
  - Radius 28 px.
- [ ] **Step 4: Run** — Expected: PASS.
- [ ] **Step 5: Commit** `feat(aylanma): side view of the solid with the plane, θ and γ`.

---

### Task 3: The sixth tool in the menu, the start page and the address

**Files:**
- Modify:
  - `src/presentation/navigation/tools.ts`: add `'aylanma'` last to `TOOLS`;
  - `src/i18n/messages.ts`: `tools.aylanma`, new `round` block (keys below);
  - `src/i18n/locales/{tk,ru,en}.ts`;
  - `src/presentation/pages/App.tsx`;
  - `src/presentation/pages/HomePage.tsx`;
  - `src/presentation/atoms/ToolPicture.tsx`;
  - `src/presentation/text/theory.ts`: `aylanma: []`, filled in step 4 of the spec;
  - home intro "Bäş gural" → "Alty gural", "Пять инструментов" → "Шесть инструментов", "Five tools" → "Six tools".
- Create: `src/presentation/pages/RoundPage.tsx`, which for now has only the header, the stage and an `h1`.
- Test:
  - `src/presentation/navigation/tools.test.ts`: `toolFromHash('#aylanma')` is `'aylanma'`;
  - `tests/e2e/navigation.spec.ts`: count 5 → 6, plus one row that opens `#aylanma`;
  - `tests/e2e/language.spec.ts`: description regex `/^Alty gural/`;
  - `tests/e2e/phone.spec.ts`: the header links fit and do not overlap at 360 px.

**Interfaces:**
- Produces:
  - `Messages['round']` with:
    - `pageTitle`, `heading`, `intro`, `solidGroup`;
    - `solids: Record<RoundKind, string>`;
    - `radius`, `height`, `tilt`, `planeHeight`, `axisDistance`, `centreDistance`;
    - `tiltShown(deg: string): string`, `tiltSnapped(deg: string): string`;
    - `kinds: Record<SectionKind, string>`, `readout(kind: SectionKind): string`;
    - `axes(along: string, across: string): string`;
    - `area(exactPi: string | null, value: string): string`;
    - `rule(theta: string, gamma: string, kind: 'less' | 'equal' | 'more'): string`;
    - `sideLabel(kind: string): string`, `shapeLabel(kind: string, area: string): string`.
  - `RoundPage` registered under `aylanma` in `PAGES` and `titles`.
  - tk texts that are fixed: `pageTitle` "Aýlanma jisimler: tekizlik bilen kesik"; `heading` "Konusy, silindri ýa-da şary tekizlik bilen kesseň, nähili egri çykýar?"; `solids` Silindr / Konus / Şar; `home.about.aylanma` "Silindri, konusy ýa-da şary tekizlik bilen kes. Ýapgytlygy üýtgedip, tegelegiň, ellipsiň, parabolanyň we giperbolanyň nähili emele gelýändigini gör."

- [ ] **Step 1: Write the failing tests** (unit and e2e, as listed in Files).
- [ ] **Step 2: Run** `npx vitest run src/presentation/navigation` and `npx playwright test navigation language phone` — Expected: FAIL.
- [ ] **Step 3: Implement.**
  - `ToolPicture` for `aylanma` is a small cone (triangle) with a tilted line and an ellipse arc, using the existing picture classes.
  - The page title is `Aýlanma jisimler: tekizlik bilen kesik — Math 3D`.
- [ ] **Step 4: Run** the full checks from Global Constraints — Expected: all PASS.
- [ ] **Step 5: Commit** `feat(aylanma): sixth tool in the menu and on the start page`.

---

### Task 4: Controls, side view and true shape on the page

**Files:**
- Create:
  - `src/presentation/pages/useRoundModel.ts`;
  - `src/presentation/pages/roundState.ts`: pure, `clampPlane`;
  - `src/presentation/molecules/RoundSizeFields.tsx`;
  - `src/presentation/organisms/RoundSideView.tsx`;
  - `src/presentation/molecules/RoundShape.tsx`.
- Modify: `src/presentation/pages/RoundPage.tsx`, `src/presentation/styles/base.css`.
- Test: `src/presentation/pages/roundState.test.ts`, `tests/e2e/round.spec.ts`.

**Interfaces:**
- Consumes: everything Task 1 produces; `sideView` from Task 2; `Messages['round']` from Task 3; `SliderField`, `ToggleButton`, `parseSize`, `SIZE_LIMITS`, `layoutShape` (used only for fitting the outline into its box), `formatNumber`.
- Produces:
  - `clampPlane(solid: RoundSolid, plane: RoundPlane): RoundPlane`, which keeps `at` inside `planeRange` and rounds it to 0.5;
  - `useRoundModel()` returning `{ solid, plane, section, gamma, chooseKind, setSize, setTilt, setAt }`.

- [ ] **Step 1: Write the failing tests.**
  - Unit:
    - `clampPlane` on cylinder 4 × 8 with `{ tilt: 30, at: 8 }` after h changes to 5 gives at 5;
    - after tilt becomes 90 the range is 0..4, and at 8 clamps to 4;
    - for the sphere R = 5 the range is 0..10.
  - E2E in `round.spec.ts`:
    1. `#aylanma` opens with Konus pressed, r 4, h 8, θ 30°. The readout says ellipse, the axes text has "3,1" and "2,6", and the area text has "25,8".
    2. ArrowRight on the tilt slider to 63° shows `tiltSnapped` with "63,4" and the parabola readout. At 64° the readout says hyperbola.
    3. Silindr, r 3, h 20, θ 60°, height 10: the area text contains "18π".
    4. Şar R 5, d 3: circle, "16π".
    5. θ 90° on the cone with distance 0: triangle.
    6. Typing r = 25 shows the size hint and keeps 4.
    7. The side view has the θ label. It has the γ label only for the cone.
- [ ] **Step 2: Run** `npx vitest run src/presentation/pages/roundState` and `npx playwright test round` — Expected: FAIL.
- [ ] **Step 3: Implement.**
  - `RoundPage` layout:
    - the stage holds `SiteHeader tool="aylanma"` and `RoundSideView`;
    - `main` holds the `h1`, intro, solid picker (ToggleButtons in a `role="group"`), `RoundSizeFields`, the tilt slider (hidden for the sphere), the height / axis-distance / centre-distance slider, the readout (`aria-live="polite"`), the θ-vs-γ rule sentence (cone only) and `RoundShape`.
  - Colours: the solid outline uses the Kesik solid colour token, and the plane and section use the Kesik cut colour token.
  - `RoundShape` draws the outline as a polygon in a 340 × 200 box with `role="img"` and an `aria-label` from `shapeLabel`.
- [ ] **Step 4: Run** the full checks. Then take screenshots of `#aylanma` on a phone (Pixel 7) and on desktop, in light and dark themes, and look at them: labels readable, nothing overlaps, the θ arc sits on the line. Expected: all tests PASS and the screenshots are clean.
- [ ] **Step 5: Commit** `feat(aylanma): tilt and move the plane, see the side view and the true shape`. Push, wait for CI and Pages to be green, open the live `#aylanma` and check the default ellipse. Update the Obsidian note `~/Documents/BotForge/Taslamalar/MathLab.md`.
