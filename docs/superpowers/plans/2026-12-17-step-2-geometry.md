# Step 2: geometry — implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans.

**Goal:** `src/domain` computes the cross-section of the five solids exactly: its polygon, sides, area and the two pieces with their volumes.

**Architecture:** pure functions and plain data, no packages, no React. Tests first; the property tests check the answers against independent formulas.

**Tech stack:** TypeScript, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-17-kesik-3d-design.md`, sections 4, 5 and 10.

## Global constraints

- `domain` imports only `domain` (enforced by `tests/architecture.test.ts`).
- Dimensions must be finite and above 0, or `buildSolid` throws `RangeError`.
- A section point lies strictly inside an edge. Two points on one edge, or three on one face, give no section.

## Review focus

1. Plane passes exactly through a vertex → no duplicate polygon vertices (Task 2).
2. Points order swapped → same polygon, area and pieces, only the normal flips (Task 2).
3. Very different dimensions (2 × 20 × 20) → still exact (Task 3).
4. A point very close to a vertex → still a valid section (Task 3).
5. NaN or negative distance → `out-of-range`, never a crash (Task 2).

### Task 1: vectors and solids

**Files:** `src/domain/{at,vector,solids}.ts`; test `src/domain/solids.test.ts`.

**Produces:** `type SolidSpec`, `interface Solid { spec, vertices, faces, faceNormals, edges, labels, radius, volume }`, `buildSolid(spec): Solid`.

- [x] Tests: Euler `V − E + F = 2`; every face normal points outward; volumes `216`, `160`, `9√3·6`, `72`, `18√2`; all edges of the regular solids equal; bad dimensions throw.
- [x] Fail, implement, pass, commit.

### Task 2: the section

**Files:** `src/domain/section.ts`; test `src/domain/section.test.ts`.

**Produces:** `EdgePoint`, `findEdge`, `edgePoint(solid, from, to, distance)`, `pointAt`, `cut(solid, points): CutResult`, `Section`.

- [x] Tests with known answers: cube hexagon `27√3`, corner triangle `2√3`, cuboid rectangle `40`, tetrahedron square `9`, pyramid square `9`; the three failure reasons.
- [x] Fail, implement, pass, commit.

### Task 3: pieces, and the property tests

**Files:** `src/domain/pieces.ts`; tests `src/domain/pieces.test.ts`, `src/domain/properties.test.ts`.

**Produces:** `split(solid, section): { below: Piece; above: Piece }`, `surfaceVolume(faces, origin?)`.

- [x] Known volumes: `4/3`, `40`, `9`, `9√2/4`.
- [x] 6 000 random sections: sides = crossed faces + edges lying in the plane, points on the plane and on edges, convex, area = independent formula, pieces sum to the solid, each piece is a closed surface.
- [x] Fail, implement, pass, commit, push, PR.
