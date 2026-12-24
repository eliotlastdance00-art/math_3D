# Aýlanma jisimler, 2-nji ädim: 3D sahna — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The solid on the left turns in 3D (drag or arrow keys). The plane is shown as a see-through pane. The part below the plane stays solid with its red cut face, and the part above is a faint ghost. The side view moves to the right column, next to the true shape.

**Architecture:** An SVG 3D picture of the same kind as Funksiýa and Matrisa (`SurfaceScene`, `TurningStage`, `view.ts`), not WebGL.
- The solid becomes a mesh of flat faces.
- The plane splits the mesh into two convex pieces. Each piece is drawn with only its front faces, so no depth sorting is needed.
- The draw order is exact for two convex pieces on opposite sides of a plane: the far piece, then the pane, then the near piece.

**Tech Stack:** React 19, TypeScript strict, SVG, Vitest, Playwright. No new packages.

**Spec:** `docs/superpowers/specs/2026-12-23-aylanma-jisimler-design.md` (§4 points 3–6, §7 "Sahna", §8 step 2).

## Deviation from the spec (to be approved with this plan)

The spec §7 says `RoundScene (react-three-fiber), lazy-loaded like Kesik's SolidScene`. This plan uses SVG instead.

| | SVG (this plan) | WebGL, react-three-fiber (spec) |
|---|---|---|
| Speed on a weak phone | No separate file and no WebGL start-up. The audit (2026-12-23, throttled lab run) measured Kesik's WebGL scene appearing only after 10–21 s. | Same 10–21 s wait, with the side view standing in until then. |
| Match with the site | Same look and the same turning as Matrisa and Funksiýa. | Same look as Kesik. |
| Shading of round surfaces | Flat faces with light-dependent colour; the faces show slightly. | Smooth shading. |
| Risk | Painter artefacts, avoided here by convex pieces with front faces only. | A failed WebGL start needs a fallback; Kesik has one (`ErrorBoundary`). |
| Task sheet (step 4) | The same SVG prints and saves as a picture directly. | Needs a separate flat drawing. |

## Global Constraints

- Work on `main`. Commit with `git -c user.email=281608528+eliotlastdance00-art@users.noreply.github.com commit`, English conventional message, no co-author line.
- Before each commit, run `npm run typecheck`, `npx vitest run`, `npm run build` and `npx playwright test`. Close any preview server of my own before Playwright, because the Vite lock blocks its server.
- Before the push, take screenshots on a phone (Pixel 7) and on desktop at 1280 × 800, in light and dark themes, and look at them. Push over HTTPS, wait for CI and Pages to be green, then open the live `#aylanma`.
- Layers: pure maths stays in `domain`. Meshes and draw order are presentation, under `src/presentation/scene/`, pure and tested.
- Colours from tokens only: `--solid-high`, `--solid-low`, `--cut`, `--edge`, `--ink-soft`.
- Turning: `TurningStage` as in Funksiýa, 16 px for each arrow key press, pitch limits from `view.ts`.
- Start view `{ yaw: -0.6, pitch: 0.42 }`. Mesh resolution: `AROUND = 64` segments around the axis, `RINGS = 24` for the sphere. Cylinder and cone sides are one ring of quads, or of triangles at the apex.
- Ghost opacity 0.14 (the `FADED` value of Funksiýa). Pane opacity 0.16, as `ScenePane` in Funksiýa.

## Review Focus

1. **Plane through a mesh vertex or along a face** (θ = 0 at a ring height, or the cylinder at θ = 90° touching the side): no zero-area slivers and no NaN in `points`. Pinned in Task 1.
2. **Section `none`** (the plane misses the solid): no cut face. The pane is still drawn and the whole solid is one piece. Pinned in Tasks 2 and 3.
3. **Viewer exactly edge-on to the plane** (`turn(normal)[2] = 0`): one fixed order, no flicker between frames. Pinned in Task 2.
4. **Speed while dragging on a phone:** up to 2 × 64 × 24 faces for the sphere, clipped and drawn on every view change. Measured in Task 3 with the CPU 4× slower, and the number is reported.
5. **Phone layout:** the pinned 3D picture, the side view in the column and the true shape must not overlap or push the sliders out of reach. Pinned by the e2e and screenshot step in Task 3.

---

### Task 1: The mesh of a round solid and its split by the plane

**Files:**
- Create: `src/presentation/scene/roundMesh.ts`
- Test: `src/presentation/scene/roundMesh.test.ts`

**Interfaces:**
- Consumes: `RoundSolid` and `RoundPlane` from `domain/roundSolids`; `Vec3` and its helpers from `domain/vector`.
- Produces:
  ```ts
  export interface MeshFace { points: Vec3[]; normal: Vec3 }  // outward unit normal; scene coords, y up, base at y = 0
  export const AROUND = 64; export const RINGS = 24;
  export function solidMesh(solid: RoundSolid): MeshFace[];
  /** Unit normal of the plane, pointing to the removed (upper) side: (−sin θ, cos θ, 0); (1, 0, 0) at θ = 90. */
  export function removedSide(plane: RoundPlane): { normal: Vec3; offset: number };  // the plane is normal·p = offset
  /** Faces clipped to each side; pieces with fewer than 3 points or area < 1e-9 are dropped. */
  export function splitMesh(faces: readonly MeshFace[], plane: RoundPlane): { kept: MeshFace[]; removed: MeshFace[] };
  ```

- [ ] **Step 1: Write the failing tests.**
  - Mesh area within 1 % of the true area: cone 4 × 8 is πr·√(r² + h²) + πr²; cylinder 4 × 8 is 2πrh + 2πr²; sphere R 5 is 4πR², within 2 %.
  - Every normal is unit length and points outward: `dot(normal, centroid − centre) > 0`, with centre (0, H/2, 0).
  - `splitMesh(cone, { tilt: 30, at: 3 })`:
    - every kept point satisfies `normal·p ≤ offset + 1e-9`, and every removed point `≥ offset − 1e-9`;
    - kept area plus removed area equals the mesh area to 1e-9 relative.
  - θ = 90°, at = 2: `normal` is (1, 0, 0) and the kept side holds the axis.
  - Plane through a ring (cylinder, θ = 0, at = 0 and at = 8) and plane missing the solid (sphere, at = 0 with a level plane touching at one point): no face has NaN, and no face has area < 1e-9.
- [ ] **Step 2: Run** `npx vitest run src/presentation/scene/roundMesh`. Expected: FAIL, module not found.
- [ ] **Step 3: Implement.**
  - Clip each convex face against the plane with Sutherland–Hodgman (one plane, keeping the side where `normal·p − offset` is ≤ 0, or ≥ 0 for the removed side).
  - A face's normal stays as it is after clipping.
  - Bases are single 64-gons.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `feat(aylanma): mesh of the round solid, split by the plane`.

---

### Task 2: What the 3D picture draws, in order

**Files:**
- Create: `src/presentation/scene/roundScenePicture.ts`
- Test: `src/presentation/scene/roundScenePicture.test.ts`

**Interfaces:**
- Consumes:
  - from Task 1: `solidMesh`, `splitMesh`, `removedSide`;
  - from the domain: `sectionOf`, `toSpace`, `RoundSection`;
  - from `view.ts`: `turn`, `View`;
  - from `look.ts`: `lightOn`.
- Produces:
  ```ts
  export type Mark =
    | { kind: 'kept' | 'removed'; points: Vec3[]; light: number }  // light 0..1
    | { kind: 'cut'; points: Vec3[] }                              // the section, filled red
    | { kind: 'pane'; points: Vec3[] }                             // the plane, a square of side 2.6·radius around the section's middle
    | { kind: 'hiddenCut'; points: Vec3[] };                       // the section outline, dashed, when the kept piece hides it
  /** In drawing order; points in scene coordinates centred on the solid's middle. */
  export function roundScenePicture(solid: RoundSolid, plane: RoundPlane, section: RoundSection, view: View): Mark[];
  export function sceneRadius(solid: RoundSolid): number;  // √(W² + (H/2)²), for the scale
  ```

- [ ] **Step 1: Write the failing tests.**
  - Only front faces: every `kept` and `removed` mark has `turn(normal, view)[2] > 0`. Test this with the normals kept beside the marks in a debug field, or by checking that the count equals the count of front faces in the split.
  - The rule: the side whose normal points to the viewer is near. The far piece is drawn first, then the pane, then the near piece. The kept piece's cut face points to the removed side.
  - Viewer above (default view, cone 30°/3), so the removed side is near. Order: the `kept` faces, `cut`, `pane`, the `removed` faces. There is no `hiddenCut`.
  - Viewer below (pitch −0.8), so the kept side is near. Order: the `removed` faces, `pane`, the `kept` faces, `hiddenCut`. There is no `cut`, because it faces away.
  - Section `none` (cylinder, θ = 90, at = 4 is a segment; sphere at = 0 is a point): no `cut` mark. The `pane` is present.
  - Edge-on view, with `turn(normal)[2]` equal to 0 within 1e-12: the kept side counts as near, the same order as the "viewer below" case, so the order never flickers.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.**
  - The removed side is near only when `turn(normal, view)[2] > 1e-12`.
  - The cut polygon is `section.outline` mapped by `toSpace`, minus (0, H/2, 0).
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Commit** `feat(aylanma): what the 3D picture draws, and in which order`.

---

### Task 3: The 3D scene on the page; the side view moves beside the true shape

**Files:**
- Create: `src/presentation/scene/RoundScene.tsx`.
- Modify:
  - `src/presentation/pages/RoundPage.tsx`: `TurningStage` in the stage; side view and true shape in `main`, in a `.round-views` block;
  - `src/presentation/pages/useRoundModel.ts`: `view` and `turnTo`;
  - `src/i18n/messages.ts` and the three locales: `round.turnLabel`, `round.sideCaption`;
  - `src/presentation/styles/base.css`.
- Test: `tests/e2e/round.spec.ts`.

**Interfaces:**
- Consumes: Task 2 `roundScenePicture` and `sceneRadius`; `TurningStage`; `toScreen`.
- Produces:
  - `RoundScene({ solid, plane, section, view, size })`: `<svg class="round-scene" aria-hidden="true">`. Its marks are `polygon.kept`, `polygon.removed`, `polygon.pane`, `polygon.cut` and `polyline.hidden-cut`. The scale is `Math.min(w, h) * 0.42 / sceneRadius`.
  - The texts:
    - `round.turnLabel`: tk 'Jisimi aýlamak: süýre ýa-da ok düwmelerini ulan', ru 'Поворот тела: перетащи или используй стрелки', en 'Turn the solid: drag or use the arrow keys';
    - `round.sideCaption`: tk 'Gapdaldan görnüş', ru 'Вид сбоку', en 'Side view'.
  - `RoundSideView` is drawn in a fixed 340 × 260 box.

- [ ] **Step 1: Write the failing e2e tests** in `round.spec.ts`:
  - `#aylanma` shows `svg.round-scene` with at least 20 `polygon.kept` and exactly 1 `polygon.cut`. The side view `svg.round-side` is inside `main` and has the caption 'Gapdaldan görnüş'.
  - Focusing the group 'Jisimi aýlamak: süýre ýa-da ok düwmelerini ulan' and pressing ArrowRight changes the `points` of the first `polygon.cut`.
  - A drag of 100 px across the canvas also changes them.
  - Cylinder, θ 90°, axis distance 4: no `polygon.cut`, the pane is still there.
  - The existing tests in `round.spec.ts` must still pass unchanged, except their selectors for the side view.
- [ ] **Step 2: Run** `npx playwright test round`. Expected: the new tests FAIL.
- [ ] **Step 3: Implement.**
  - The kept face fill is `color-mix(in srgb-linear, var(--solid-high) {light·100}%, var(--solid-low))`, as Funksiýa does it. Removed faces use the same fill at opacity 0.14. The pane is `var(--ink-soft)` at 0.16 opacity. The cut is `var(--cut)` with a 2 px `var(--edge)` outline. The hidden cut is `var(--cut)`, dashed `5 4`.
  - Face outlines are drawn faintly, like the Funksiýa grid. The base rim is visible through the face strokes.
- [ ] **Step 4: Run** the full checks. Then:
  - **Speed:** with CDP CPU throttling 4×, time 20 ArrowRight presses on the sphere R 5 (the largest mesh), from keydown until the next animation frame. Record the median per press in the commit message. If it is above 50 ms, lower `RINGS` to 16 and `AROUND` to 48, measure again and record both numbers.
  - **Screenshots** on a phone and on desktop, in light and dark themes, for a cone ellipse, a cone hyperbola, a cylinder rectangle and a sphere. Check that the cut face is clearly red, that the ghost does not hide the cut, and that nothing overlaps on the phone.
  - Expected: all tests PASS and the screenshots are clean.
- [ ] **Step 5: Commit** `feat(aylanma): the solid in 3D, turned by drag or keys; the plane splits it`. Push, wait for CI and Pages to be green, check the live page, and update the Obsidian note.
