# math_3D

An interactive 3D maths lab in Turkmen, Russian and English.

The first tool is **Kesik** (cross-sections): cut a solid with a plane, guess the shape of the cross-section, then see it. It is being built step by step: you can turn five solids and slide the three points; cutting comes next.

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
