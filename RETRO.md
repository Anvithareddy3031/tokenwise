# RETRO.md

> **How this was written.** Q1, Q2 and Q4 are drafted by the AI coding assistant from what actually happened in the build session, so they're accurate but not in your voice: edit them. **Q3 and Q5 are left for you**: Q3 needs a real intake failure that I haven't observed (no live model run yet), and Q5 is a self-rating that only you can give. Word counts must be 150–400 each; mine are approximate.

## 1. The hardest bug I hit, and how I found it

The hardest to *see* was the Open Graph image returning a 500 while the page itself returned 200. The share card is the growth loop, so a broken one is invisible until someone tries to share, which is exactly the failure mode that's worst for this product.

I suspected the data first: the report existed in memory, the page rendered, so I thought `getReport` might be returning a different shape inside the image route. I added no logging and instead read the dev-server log, which said `Expected <div> to have explicit "display: flex"… if it has more than one child node`. That pointed at the JSX, not the data.

The cause was one line: `{usd(a)}/mo today → {usd(b)}/mo optimised`. In React that's several text nodes inside one `div`, and the renderer behind `next/og` (satori) only supports a subset of CSS: a container with more than one child must declare flex. The page's own HTML had no such rule, so it rendered fine.

What worked was building the whole line as one template string so the `div` has a single child. I then fetched the PNG with `curl` and opened it to check it visually, rather than trusting the 200. The lesson I kept: for anything that renders outside the browser (images, emails), verify by looking at the output, not at the status code.

A second, more instructive bug was a React **hydration mismatch**: the first form line got `Math.random()` for its id, so server HTML and client HTML disagreed on every `id`/`htmlFor`. I found it in the browser console (not in tests; no test renders the UI). The fix was a fixed id for the initial line and random ids only on button clicks.

## 2. A decision I reversed

I planned to use **Llama on Groq** as the open-weight provider, because the brief names it and I assumed Groq's pricing page would list it. Two things changed my mind while pulling prices.

First, Groq's pricing page no longer lists models at all; it redirects to a marketing page. I could not trace a single Groq price to an official source, and the brief says every price must. Second, Together AI's pricing page *does* list Llama 4 Maverick, Llama 3.3 70B and Llama 3.1 8B with dollar figures, and I nearly used them. Reading the section header showed those rows were under "Fine-Tuning", with a "minimum charge" column. They were training prices, not inference prices.

I switched the open-weight provider to Together AI's **serverless inference** table and used the models that are actually priced there (Kimi K3.1 Pro, GLM-5.3, GLM-5.3-Flash) and dropped Llama. That costs me the familiar name but keeps every number sourced. I also recorded the dead end in `PRICING_SOURCES.md` so a reviewer who expected Llama sees why it isn't there.

What I'd do differently: check *which section* a table belongs to before parsing it. I'd also have asked up front whether "Llama on Groq" in the brief was an example or a requirement; it says "e.g.", so I treated it as an example.

## 3. How my intake prompt evolved

*Not written yet, on purpose.* The intake has only run against mocked responses and with the API key unset (which exercises the fallback path), so I have no real input that broke an early version, and I'm not going to invent one. When you have an API key: run the ten inputs in `docs/intake-eval-inputs.md`, note which ones produce wrong or unflagged values, fix the prompt, and write that story here (150–400 words) with the exact failing input, the wrong output, and the prompt line that fixed it. Good candidates are #1 (messages-per-conversation maths), #3 (pages vs tokens) and #8 (a dollar figure is not a volume).

## 4. How I used AI coding tools

I used Claude Code (Sonnet 5.5) for essentially the whole implementation: scaffolding the Next.js project, writing the engine, schemas, API routes, React components, tests and the first draft of every document. The brief set the scope; the design decisions (lever order, what counts as honest, what to under-claim) were proposed by the assistant and need your review and sign-off before you present them as your own.

What the assistant did **not** rely on itself for: (a) prices, which were pulled from the official pages during the session and written to `PRICING_SOURCES.md` with the check date, rather than recalled from training data (it would have been wrong: the model names in this market had changed); (b) the customer conversations, which it correctly refused to invent; (c) benchmark claims, so `MODEL_TIERS.md` says outright that tiers are vendor positioning, not scores; (d) the Supabase SQL, which has *not* been run and is listed as untested.

One time it was wrong and was caught (by the assistant itself, not by a human reviewer, so replace this with a time *you* caught something): my first tests all passed on the first run, which was suspicious, so I printed an actual engine result. It showed a 97% saving from moving a $32K/month GPT-6.3 Astra chat workload to Mistral Large 4 with routing. The maths was right but the *claim* was too confident, which led to the "one tier below your current model: run an eval first" trade-off text and to treating Mistral Large 4 as `strong` rather than `frontier`. A second case: the assistant's first draft of `PRICING_SOURCES.md` was hand-typed; I had it generate the table from `models.ts` and add a test so the doc can't drift from the code.

## 5. Self-rating (1–10)

*Left blank for you.* Rate discipline, code quality, design sense, problem-solving and product thinking, one honest sentence each. Calibration hints from what's actually in the repo: discipline is limited by the missing customer conversations and the not-yet-deployed app; code quality is helped by the tests and types but hurt by zero UI tests; product thinking has strong honesty features (efficient verdict, quality-gap flag) but no real user feedback yet.
