# Math 3D tutor server

A Cloudflare Worker between the site and the model. It keeps keys off the browser, answers only
the site's own addresses, checks every request, and puts the tutor's rules in front of the model:
explain the site's own worked solution, and give hints only until the student has answered.

The site sends `POST /tutor` with the task, its answer and solution, the student's choice and the
talk so far (see `src/request.ts`); the reply is `{ "text": "..." }` or `{ "error": "..." }`.

## Models

`PROVIDER` and `MODEL` in `wrangler.jsonc` choose the model. Only `workers-ai` exists now: Cloudflare
Workers AI, free up to a daily allocation (10,000 Neurons a day on the Free plan); past it the
model refuses until the next day and nothing is billed. A paid model gets its own adapter in
`src/providers.ts`; the site does not change.

## Deploying

Needs a Cloudflare account. From this folder:

```sh
npx wrangler login     # opens the browser to sign in to Cloudflare
npx wrangler deploy    # prints the address, https://math-3d-tutor.<account>.workers.dev
```

Then open `https://math-3d-tutor.<account>.workers.dev/tutor` in a browser: a `{"error":"origin"}`
page means the server is up and reachable from where you are.
