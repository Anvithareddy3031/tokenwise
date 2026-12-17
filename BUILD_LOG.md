# BUILD_LOG.md

One entry per day. Days 4 to 6 are filled in on the day. Entries for days 1 to 3 were drafted with an AI coding assistant from the session and git history.

## Day 1 — 2026-12-15

**Hours worked:** _(fill in)_

**Shipped today:** Read the brief and scoped the six features. Collected prices from the official provider pages. Wrote the model catalogue, the cost engine with a fixed lever order (downgrade, caching, batch, routing, committed capacity), the intake validation, the API routes and the first tests. The session started in the evening and was committed just after midnight, so git dates this work 16 December.

**Learned:** Provider pricing pages differ a lot: OpenAI's consumer pricing page is not its API price table, and the Llama rows on Together AI's page are fine-tuning prices, not inference prices.

**Stuck on:** Groq no longer lists per-model prices, so I assumed Together AI as the hosted open-weight provider. Mistral only says cached input is up to 90% cheaper, so reading from cache is assumed to cost 0.1x and is flagged.

**Tomorrow:** Build the interface, deploy and write the documents.

## Day 2 — 2026-12-16

**Hours worked:** _(fill in)_

**Shipped today:** Committed the first build just after midnight: form with saved state, review step for AI intake, report page, lever chart, share image and documents. Deployed to Vercel, made a first speed fix and added API route tests (30 tests in total). 11 commits, `c50b9af` to `cf5c455`.

**Learned:** `next/og` needs `display: flex` on any element with more than one child. A random id on the first form line causes a hydration mismatch.

**Stuck on:** Mobile Lighthouse performance on the live site was not reliably 85 or more. No database or API keys connected yet.

**Tomorrow:** Connect the database, then bring the performance score up.

## Day 3 — 2026-12-17

**Hours worked:** _(fill in)_

**Shipped today:** Connected Supabase and ran the schema; tested saving a report, the share link, the share image and lead storage on the live site. Loaded the workload form only when needed (live performance median 82 to 96 over five runs). Added screenshots and a demo video. Rewrote this log and the pricing sources into the required formats.

**Learned:** Deferring work below the fold helped far more than splitting hydration with Suspense, which made no measurable difference.

**Stuck on:** No Anthropic or Resend key yet, so AI intake and report emails are untested against the real services. No customer conversations yet.

**Tomorrow:** Customer conversations.

## Day 4 — 2026-12-18

**Hours worked:**

**Shipped today:**

**Learned:**

**Stuck on:**

**Tomorrow:**

## Day 5 — 2026-12-19

**Hours worked:**

**Shipped today:**

**Learned:**

**Stuck on:**

**Tomorrow:**

## Day 6 — 2026-12-20

**Hours worked:**

**Shipped today:**

**Learned:**

**Stuck on:**

**Tomorrow:**
