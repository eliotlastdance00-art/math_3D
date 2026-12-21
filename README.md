# math_3D

An interactive 3D maths lab in Turkmen, Russian and English.

Four tools, each with tasks (guess first, then see why), a free mode and a worksheet to print or save as a picture:

- **Kesik** (`#kesik`): cut a solid with a plane, guess the shape of the cross-section, then see it.
- **Matrisa** (`#matrisa`): type a 3×3 matrix and watch what it does to the cube, the axes and i, j, k.
- **Funksiýa** (`#funksiya`): the graph of z = f(x, y), its level curves, partial derivatives and tangent plane.
- **Yzygiderlik** (`#yzygiderlik`): the terms of a sequence on a graph, the ε-neighbourhood of a limit and n₀.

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
| `npm run build && npm run test:e2e` | Browser tests on the built app (once: `npx playwright install chromium`) |

## Where things are

- `src/domain`: the geometry, pure functions without any library
- `src/application`: what a person may do, for example where a point may go
- `src/i18n`: languages and texts
- `src/presentation`: the page, from small parts to whole pages
- `docs/superpowers/specs`: what we build and why
- `docs/superpowers/plans`: how each step is built

The Geologica font in `public/fonts` is under the SIL Open Font License.
