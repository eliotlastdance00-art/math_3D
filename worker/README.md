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

## Comparing models

`worker/eval` asks models the requests the site itself sends (`requests.json`: one task per tool,
before and after the guess) with the tutor's own rules, and writes a report to
`worker/eval/results/` to grade by reading: Turkmen, correctness and how much each reply helps,
1 to 5. The machine only flags replies that are not Latin Turkmen, carry LaTeX or Markdown, or name
the answer before the guess.

It calls the Workers AI REST API, so it needs the account ID and an API token with the
"Workers AI - Read" and "Workers AI - Edit" permissions. Keep them in the environment, never in a file
in the repo:

```sh
export CF_ACCOUNT_ID=...   # Cloudflare dashboard, Workers AI, "Use REST API"
export CF_API_TOKEN=...
MODELS="@cf/first/model,@cf/second/model" npm run eval:tutor
```

Without `MODELS` it asks the model in `wrangler.jsonc`. Each model gets 25 questions; they count
against the same daily free allocation as the tutor itself. To collect `requests.json` again after the
site changes: `npm run build:e2e && npm run preview`, then `node worker/eval/capture.mjs`.
