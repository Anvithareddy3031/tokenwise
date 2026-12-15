# ARCHITECTURE.md

## System diagram

```mermaid
flowchart LR
  V[Visitor] -->|plain English, max 1,500 chars| UI[Next.js page<br/>Calculator client component]
  V -->|manual fields| UI
  UI -->|POST /api/intake| IN[Intake route]
  IN --> RL{Per-IP rate limit<br/>5/h, 15/day}
  RL -->|ok| CAP{Reserve worst-case cost<br/>vs daily cap}
  CAP -->|ok| LLM[(Anthropic Haiku-class<br/>forced tool call)]
  LLM --> ZOD[zod validation]
  ZOD -->|valid| UI
  RL -->|blocked| FB[Fallback: manual form + message]
  CAP -->|cap hit| FB
  LLM -->|error / timeout| FB
  ZOD -->|invalid| FB
  FB --> UI
  UI -->|user reviews/edits, presses button| RP[POST /api/reports]
  RP --> ENG[Cost engine<br/>pure TypeScript, deterministic]
  ENG --> DB[(Postgres / Supabase<br/>reports)]
  RP -->|id| UI
  UI -->|redirect| R[/r/id public report<br/>server-rendered/]
  R --> DB
  R --> OG[/r/id/opengraph-image<br/>next/og PNG/]
  R -->|email form| LD[POST /api/lead]
  LD --> RL2{rate limit + honeypot}
  RL2 --> DB2[(leads)]
  LD --> EM[Resend transactional email]
```

## Data flow: plain English to final report

1. **Intake (optional).** The visitor types a description. The server checks size (≤ 1,500 chars), then the per-IP limits, then atomically **reserves** the worst-case cost of one call against today's cap. Only then does it call the model with a forced tool call. The response is validated with zod; unknown model ids, out-of-range numbers, prose answers, HTTP errors and timeouts all become a fallback message.
2. **Review.** Validated lines populate the form. Any field the model left `null` gets a default, and defaults plus model estimates are flagged "estimated". Nothing is priced yet.
3. **Calculate.** The browser posts the (re-validated) workload to `/api/reports`. The engine (`src/lib/engine.ts`) runs: current cost → model choice → caching → batch → routing → committed discount. The result and the input are stored under a random 10-char id.
4. **Share.** `/r/[id]` renders from the stored snapshot (not recomputed, so a later price change doesn't silently rewrite someone's shared report). The public record contains no email or company: those live in a separate `leads` table keyed by report id.
5. **Capture.** The email form posts to `/api/lead` (rate limit, honeypot, duplicate-email cap), stores the lead and sends the report link by Resend if configured.

## The cost engine in one paragraph

Per line: cost = (fresh input + cached-prefix cost + output) × (1 − batchable share × batch discount). The cached prefix costs one write per TTL window (capped by request count) plus reads at the provider's real cache-hit price (hit rate capped at 90%). Levers run in a fixed order, each on the result of the last: **model downgrade, caching, batch, routing, committed capacity**. Savings per lever = spend before − spend after, so the chart sums exactly to the headline. The model chosen in step 1 is the one **cheapest after caching and batch**, so a model with a great cache price can win; and caching/batch are then priced on *that* model, which is what prevents counting savings on a model you've just replaced. A lever is applied only if it lowers the bill. Details of assumptions: `ASSUMPTIONS` in `engine.ts`, shown on every report.

**Routing assumption.** A fixed share of requests is "easy" enough for the provider's smallest cheaper model: chat 40%, extraction 70%, summarisation 50%, RAG 40%, code 25%, agentic 15%. These are deliberately round, judgment-based numbers (extraction and summarisation are the most routable; code and multi-step agents the least because one wrong step cascades). Routing is **off** for "must stay frontier" lines. These are assumptions, labelled as such on the page, not measured values.

## Why this stack

- **Next.js (App Router) + TypeScript + Tailwind.** One deployable unit for pages, API routes and the dynamic OG image (`next/og`), with server rendering for the share pages (crawlers need real HTML for link previews) and a small client bundle (only the form is a client component). TypeScript because the engine and schemas share types with the UI and the validator. Tailwind v4 for speed without a component template (no prebuilt dashboard kit).
- **zod** for the single source of truth on shapes: form payload, LLM output, lead payload.
- **Supabase (Postgres) over PostgREST, no SDK.** Needed shared state across serverless instances for rate limits, the spend cap and reports. Atomic counters are SQL functions (`supabase/schema.sql`), which is the only safe place to do "check then increment". Using `fetch` rather than the SDK keeps the bundle and dependency list small. An in-memory fallback exists **for local development only**.
- **Resend** over raw SMTP/SES because the free tier is enough and it's a single `fetch`.
- **No analytics script, no UI library**: Lighthouse score and privacy story.

## How LLM cost and latency are bounded

| Control | Value | Where |
|---|---|---|
| Max input | 1,500 chars (≈ 400 tokens), enforced on client and server | `intakeRequestSchema` |
| Max output | 1,200 tokens | `INTAKE_MAX_OUTPUT_TOKENS` |
| Model | Haiku-class, temperature 0 | env `INTAKE_MODEL` |
| Worst case per call | < $0.005 (asserted in a test) | `worstCaseCostUsd` |
| Per-IP rate limit | 5/hour, 15/day (IP hashed with a salt) | `/api/intake` |
| **Hard daily cap** | `LLM_DAILY_CAP_USD` default $3, **clamped to $4.50 in code regardless of env** | `ABSOLUTE_CAP_USD` |
| Reservation before spend | worst-case cost reserved atomically *before* the call; settled to actual after | `reserve_spend` SQL |
| Timeout | 12 s, then fallback | `INTAKE_TIMEOUT_MS` |
| When the cap is hit | Intake returns a friendly message; the manual form and reports keep working; resets 00:00 UTC | route |
| Hard backstop | Set a spend limit on the provider key itself (documented in README); the app cap is the first line, not the only one | ops |

Why $3 and not $5: with concurrent requests and the occasional timeout that is billed but not settled, headroom under the brief's $5/day is deliberate. Timeouts keep their reservation (they may have been billed); clean provider rejections are refunded.

Latency: one short model call (typically 1–3 s) is the only slow step; everything else is in-process arithmetic (< 5 ms) plus one DB write.

## What I'd change to handle 10,000 reports a day

That is ~0.12 reports/second on average; 10x peaks are ~1/s. The current design already copes with the compute, so the changes are about the edges:

1. **Rate limiting and spend cap in Redis** (Upstash) instead of Postgres counters: cheaper per hit, no write amplification on the hot path, and a TTL instead of a cleanup job for `rate_limits`.
2. **Cache the OG image and report HTML at the CDN** (`Cache-Control: s-maxage`, immutable per id), since reports never change. Today each social crawler hit recomputes the PNG.
3. **Queue lead emails** (outbox table + worker) so a Resend outage never slows or fails a lead save.
4. **Partition or TTL old reports** and archive them, add an index on `leads.email`, and move analytics events to a column store.
5. **Bot protection** on `/api/reports` (Turnstile) as soon as someone scripts it; at 10K/day the per-IP limits alone won't stop a botnet.
6. **Price data as versioned rows**, not a TS file, with a daily job that diffs official pricing pages and opens a PR; this is also the engine for the "price-change alerts" bonus.
7. **Move the LLM call to a queue with a global concurrency limit** so a spike can't exhaust provider rate limits.
