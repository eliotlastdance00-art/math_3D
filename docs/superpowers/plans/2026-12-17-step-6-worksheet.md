# Step 6: worksheet, print and picture — implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans.

**Goal:** a teacher prints the task on the screen or saves it as a PNG; the answer is a separate sheet.

**Spec:** `docs/superpowers/specs/2026-12-17-kesik-3d-design.md`, sections 3 and 7.

## Decisions

- One sheet is one SVG, so paper and picture cannot differ. The picture is copied shape by shape from the page onto a canvas. Loading the SVG as an image was tried first: its fonts sometimes arrive late, and ň came out in another font.
- The sheet says where P, Q, R are (`CP = 3 sm`), or the task could not be solved exactly. So it needs the names of the vertices, and the cuboid is given as AB, BC, AA₁.
- The drawing follows the angle on the screen: the teacher chooses how it looks.
- The answer is closed on the screen, so it does not spoil the guess.

## Review focus

1. Letters never cover each other or a point, for any task and any angle.
2. Printing from the browser's own menu gives the task, not the whole page and not the answer.
3. Long Russian sentences stay inside the sheet.
4. No Geologica in the picture → Turkmen letters would look different (ň, ý, ş).
5. If the browser cannot make the picture, the page says so.

### Task 1: drawing and labels
**Files:** `presentation/worksheet/{labelPlaces,wrap}.ts`, `Drawing.tsx`, with tests.
- [x] Test, implement, pass.

### Task 2: sheets, print, picture
**Files:** `worksheet/{TaskSheet,AnswerSheet,SheetText}.tsx`, `worksheet/savePicture.ts`, `organisms/Worksheets.tsx`, texts, styles; `tests/e2e/worksheet.spec.ts`.
- [x] Browser tests, implement, look at the PDF and the PNG, commit, push, PR.
