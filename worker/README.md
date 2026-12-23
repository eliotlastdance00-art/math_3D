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

### Which models, and what a run costs

From the Workers AI catalogue and pricing page (read 2026-12-23). None of them says it knows
Turkmen; that is what the comparison finds out. Left out: models that need a paid plan (GLM 5.x,
DeepSeek V4, Kimi, Inkling), ones behind an access form (Apertus, EuroLLM), and code, vision,
voice and safety-classifier models.

| Model | Neurons per 1M tokens, in / out | At most, for 25 questions |
| --- | --- | --- |
| `@cf/google/gemma-4-26b-a4b-it` | 9,091 / 27,273 | 727 |
| `@cf/zai-org/glm-4.7-flash` (says "100+ languages") | 5,500 / 36,400 | 639 |
| `@cf/openai/gpt-oss-120b` | 31,818 / 68,182 | 2,273 |
| `@cf/mistralai/mistral-small-3.1-24b-instruct` | 31,876 / 50,488 | 2,099 |
| `@cf/meta/llama-4-scout-17b-16e-instruct` | 24,545 / 77,273 | 2,000 |

"At most": the longest request is 1,900 bytes of UTF-8; with 100 tokens added for the chat template,
it is taken as 2,000 input tokens, since these tokenizers make no more tokens than bytes. Each
reply is at most 400 tokens (`max_tokens`). All five together stay under 7,800 Neurons: inside one
day's free 10,000.

```sh
MODELS="@cf/google/gemma-4-26b-a4b-it,@cf/zai-org/glm-4.7-flash,@cf/openai/gpt-oss-120b,@cf/mistralai/mistral-small-3.1-24b-instruct,@cf/meta/llama-4-scout-17b-16e-instruct" npm run eval:tutor
```

### The result (2026-12-23)

Gemma 4 stays: of the five it wrote the clearest Turkmen and led the student from the site's own
solution step by step; 2 of its 25 replies had LaTeX in them. GLM 4.7 Flash wrote Turkmen words that
made no sense, gpt-oss-120b used LaTeX or Markdown in half its replies, Llama 4 Scout mixed in
Cyrillic and took 22 s a reply, and Mistral Small 3.1 once repeated itself to the end of its tokens.
Mistral refuses `chat_template_kwargs`, so it is asked with `THINKING=on`, which leaves it out.
