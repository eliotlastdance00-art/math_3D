# math_3D

An interactive 3D maths lab in Turkmen, Russian and English.

The first tool is **Kesik 3D**: cut a solid with a plane, guess the shape of the cross-section, then see it. It is being built step by step; the 3D scene is not here yet.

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

- `src/i18n`: languages and texts
- `src/presentation`: the page, from small parts to whole pages
- `docs/superpowers/specs`: what we build and why
- `docs/superpowers/plans`: how each step is built

The Geologica font in `public/fonts` is under the SIL Open Font License.
