# BUILD_LOG.md

One entry per day. **Only days that actually happened are filled in.** The brief expects 6 daily entries compared against git history; this log was started by the AI coding assistant during a single working session that crossed midnight, so it has two dated entries and four that are still empty on purpose. Please fill in hours yourself and do **not** backdate commits or invent entries.

Entry format used (the brief's exact template was not visible in the text I received, so this is my best reading):

```
## Day N: YYYY-MM-DD
Hours worked: X
What I did:
What went wrong:
Decisions / assumptions (ambiguity I resolved myself):
Commits:
```

---

## Day 1: 2026-12-15
**Hours worked:** _(fill in: the working session started in the evening)_

**What I did**
- Read the brief, scoped the MVP as six features plus the required docs.
- Pulled prices from the official pages (Anthropic, OpenAI, Google, Mistral model pages, DeepSeek, Together AI) and wrote down what each one says about caching and batch.
- Built the model/price catalogue (`models.ts`) and the deterministic cost engine (`engine.ts`) with the fixed lever order: downgrade → caching → batch → routing → committed.
- Wrote the zod schemas, the intake module (forced tool call + validation + failure types), the store (Supabase REST + in-memory), the API routes, and 23 tests.

**What went wrong**
- OpenAI's `/api/pricing` page is the consumer (ChatGPT) pricing; the API table is a different URL, and it only rendered as text via the `.md` version of the page.
- Groq's pricing page no longer lists models, and the Llama rows on Together's pricing page are *fine-tuning* prices, not inference. I had planned "Llama on Groq/Together" as the open-weight provider; that plan died here (see RETRO Q2).
- Gemini's page scrapes into 40+ models; I parsed it with a regex and misread one cache price until I read the section by hand.

**Decisions / assumptions**
- Open-weight provider = Together AI serverless (Kimi K3.1 Pro, GLM-5.3, GLM-5.3-Flash), because they are the only open-weight models I could price from a live official page.
- DeepSeek uses *peak* prices (conservative) and has only two models, so no separate "mid".
- Mistral cache read = 0.1x is an **assumption** from "up to 90%"; flagged in the app and in `PRICING_SOURCES.md`.
- Input capped at 100K tokens so Haiku 5.5's >100K pricing and OpenAI's >272K pricing never apply.
- Product name "Tokenwise" (the brief says naming is part of the test).

**Commits:** see `git log`; all of them are dated 2026-12-15 or 2026-12-16.

---

## Day 2: 2026-12-16
**Hours worked:** _(fill in)_

**What I did**
- Built the UI: landing + form with localStorage persistence, AI-intake review UX with "estimated" badges, report page (headline numbers, lever chart, per-line table with top three options, Meterline CTA at > $1K/month, honest "already efficient" state), lead form with honeypot, share bar, Open Graph image.
- Ran the app in a browser and tested the full flow: calculation → report URL → meta tags → OG PNG.
- Wrote the docs (GTM, unit economics, metrics, landing copy, architecture, tests, prompts, model tiers).

**What went wrong**
- **Hydration mismatch**: the first form line used a random id, so server and client HTML differed. Found from the browser console, fixed with a fixed first id.
- **OG image 500**: `next/og` requires `display: flex` on any div with more than one child node; my "X/mo today → Y/mo optimised" line had interpolated text nodes. Fixed by building one string.
- The sandbox's safety check refused several shell commands that contained a literal `rm`; I split file creation away from shell commands.

**Decisions / assumptions**
- Committed-capacity discount (flat 20%) is applied last, on whatever spend remains, and shown separately from "self-serve" savings. Meterline CTA is triggered by *total* savings ≥ $1,000/month; "already efficient" by *self-serve* savings < $50/month.
- Share pages are `noindex` (unguessable but public).

**Still not done as of this entry**
- Not deployed; Supabase schema not run against a real project; no live LLM test; no real email sent; no Lighthouse run; no screenshots/video; **no customer conversations (see CUSTOMER_CONVERSATIONS.md)**; RETRO Q3 and Q5 need your own answers.

---

## Day 3: _(date)_
Hours worked:

## Day 4: _(date)_
Hours worked:

## Day 5: _(date)_
Hours worked:

## Day 6: _(date)_
Hours worked:
