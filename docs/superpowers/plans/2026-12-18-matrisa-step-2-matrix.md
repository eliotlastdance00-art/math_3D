# Matrisa 3D, 2-nji ädim: matrisa hasaplamasy (issue #18)

**Goal:** a pure `src/domain/matrix.ts`: 3×3 matrix, A·v, columns A·i A·j A·k, determinant, what the matrix does to volume, and the in-between matrices for the animation.

**Spec:** `docs/superpowers/specs/2026-12-18-matrisa-3d-design.md` §5 and §11.

## Interface

- `type Matrix3 = readonly [Vec3, Vec3, Vec3]` — rows; `m[i][j]` is row i, column j.
- `IDENTITY` (E), `apply(m, v)`, `column(m, j)`, `transpose(m)`, `determinant(m)`.
- `effectOf(m): { volumeFactor, isFlat, isMirror }` — |det|, det = 0, det < 0 [1, p. 98].
- `rotationOf(m): { axis, angle } | null` — when m is a rotation other than E (mᵀm = E, det = 1).
- `transition(m, t)` — (1 − t)·E + t·m; for a rotation, the same axis with angle·t, so the cube never shrinks on the way.

## Decisions

- Any rotation matrix turns by angle, not only the ready-made examples: a student can type one in free mode (entries 0, ±1) and must see the same turning.
- 180° turns take the axis from (m + E)/2, where the usual formula divides by sin 180° = 0.
- Flat means |det| < 1e-9: entries are multiples of 0.5, so det is a multiple of 0.125 and exact in floating point.
- Not in this step: multiplying two matrices (a non-goal in §2), number input, tasks.

## Tests (`src/domain/matrix.test.ts`)

- det(E) = 1; det(diag(2, 3, 4)) = 24; two equal columns → 0; swapping two rows flips the sign; det(mᵀ) = det(m).
- `column(m, j)` = m·(i, j, k).
- 300 seeded random integer matrices −3…3: the signed volume of the cube's image (from its faces, `surfaceVolume`) equals det; `effectOf` flat ⇔ det = 0, mirror ⇔ det < 0.
- `transition`: t = 0 → E, t = 1 → m; a shear at t = ½ is the average; a 90° and a 180° turn keep det = 1 at every t, while the plain average of E and the 90° turn has det ½.
