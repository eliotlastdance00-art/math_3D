# math_3D

An interactive 3D maths lab in Turkmen, Russian and English.

Six tools, each with a picture you can change yourself. You predict the answer first, then see it in the picture and read a worked solution.

| Tool | Address | What it shows |
|---|---|---|
| **Kesik** | `#kesik` | A solid cut by a plane through three points; guess the shape of the cross-section |
| **Matrisa** | `#matrisa` | A 3×3 matrix acting on the cube, the axes and i, j, k |
| **Funksiýa** | `#funksiya` | The graph of z = f(x, y), level curves, partial derivatives and the tangent plane |
| **Yzygiderlik** | `#yzygiderlik` | The terms of a sequence, the ε-neighbourhood of a limit and n₀ |
| **Ähtimallyk** | `#ahtimallyk` | Every outcome of one to three dice as a cube in space, P(A) = m/n and throws to check it |
| **Aýlanma** | `#aylanma` | A cylinder, cone or sphere cut by a plane; circle, ellipse, parabola or hyperbola |

Every tool has:

- tasks to guess and, in all but Kesik, a free mode to try your own,
- a task sheet and its answer for teachers, to print or save as a PNG,
- definitions and theorems from the textbooks, with book and page,
- a link to the task on show, so a teacher can send one task to a whole class,
- an AI tutor under each task: hints before the guess, the slip explained after it (see `worker/README.md`).

## Run it

Needs Node 22.12 or newer.

```sh
npm ci
npm run dev
```

| Command | What it does |
|---|---|
| `npm run typecheck` | Checks types, including missing translations |
| `npm test` | Unit tests and import rules between layers |
| `npm run test:e2e` | Browser tests; builds the app first (once: `npx playwright install chromium`) |

## Where things are

- `src/domain`: the maths, pure functions without any library
- `src/application`: what a person may do, for example where a point may go
- `src/i18n`: languages and texts
- `src/presentation`: the page, from small parts to whole pages
- `docs/superpowers/specs`: what we build and why
- `docs/superpowers/plans`: how each step is built
- `worker`: the AI tutor's server, a Cloudflare Worker

The Geologica font in `public/fonts` is under the SIL Open Font License.
