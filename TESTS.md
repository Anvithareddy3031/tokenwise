# TESTS.md

Run everything: `npm test` (Vitest, no network, no API keys needed). Also in CI: `npm run lint`, `npm run typecheck`.

Single file: `npx vitest run tests/engine.test.ts`.

**30 tests across 5 files.**

## `tests/engine.test.ts`: cost engine (14)

| # | Test | What it covers |
|---|---|---|
| 1 | `matches hand-computed list price with no levers` | 1M requests × 2,000 in / 400 out on GPT-6.3 Astra = $32,000, computed by hand |
| 2 | `caching charges writes at the write rate and reads at the read rate` | Reimplements the cache formula independently (8,640 writes/month at a 5-min TTL, 90% hit rate on the rest) and compares |
| 3 | `batch discounts only the batchable share, on providers that have a batch API` | 20% batchable × 50% = 10% off on Sonnet; **zero** off on DeepSeek (no batch API) |
| 4 | `does not apply caching when the write premium makes it a loss at tiny volume` | 1 request/month: cache write costs more than it saves, so caching is not recommended |
| 5 | `lever savings sum exactly to total savings…` | **Lever bars add up to current − final spend** (nothing lost or created between stages) |
| 6 | `caching is priced on the RECOMMENDED model, not the one being replaced` | **Double-counting proof.** Caching savings on the recommended model are < 1/5 of what naive caching on the expensive current model would show, and total self-serve savings < the independently-summed naive levers |
| 7 | `optimised spend equals the independently recomputed cost of the final configuration` | Final number = re-pricing the recommended model with the chosen levers from scratch |
| 8 | `never recommends a model below the stated requirement` | All 6 task types × 3 quality levels: recommended model and all top-3 options meet the tier |
| 9 | `'must stay frontier' only offers frontier-tier models and disables routing` | Quality gate and routing exclusion |
| 10 | `flags a quality gap instead of inventing savings…` | Current model below the bar: no downgrade savings counted |
| 11 | `reports an already-efficient setup as efficient…` | Honest "already efficient" verdict, < $50/month self-serve |
| 12 | `flags big savings above $1,000/month and keeps committed discount separate` | CTA threshold; committed spend = 80% of optimised |
| 13 | `already-batching users are not credited for batch again` | `alreadyBatching` flag → zero batch lever |
| 14 | `catalogue covers six providers with a flagship, mid and small each` | Brief's coverage requirement (DeepSeek has two models) |


## `tests/intake.test.ts`: LLM output validation and failure handling (7)

| # | Test | What it covers |
|---|---|---|
| 15 | `accepts well-formed output and turns nulls into flagged defaults` | Valid output → form lines; every null is marked `inferred`; result passes the calculator's own schema |
| 16 | `rejects hallucinated model ids, out-of-range numbers and wrong types` | Unknown model id, share 1.7, string for a number, 5M input tokens, empty `lines`, non-object |
| 17 | `throws 'disabled' with no API key…` | AI off → manual-form fallback path |
| 18 | `throws 'invalid' when the model returns data that fails the schema` | Mocked provider returns `task: "poetry"` |
| 19 | `throws 'no_tool_call' on prose answers and 'http' on provider errors` | Model answers in prose / provider 500 |
| 20 | `returns validated data and a real cost on success` | Cost from usage tokens; one call bounded under $0.005 |
| 21 | `lead form validation` | Email normalisation, bad email rejected, honeypot must be empty |

## `tests/abuse.test.ts`: abuse protection (2)

| # | Test | What it covers |
|---|---|---|
| 22 | `rate limit blocks after the limit within the window` | 5/hour per key; other IPs unaffected |
| 23 | `daily spend cap refuses once the cap would be exceeded and is refundable` | Reserve → refuse → refund → reserve again |

## `tests/docs.test.ts`: docs can't drift from code (2)

| # | Test | What it covers |
|---|---|---|
| 24 | `PRICING_SOURCES.md lists every model id, its price and its source URL` | Every model in `models.ts` is sourced |
| 25 | `MODEL_TIERS.md has a placement row for every model` | Every model has a tier justification |

## `tests/api.test.ts`: API route handlers (5)

| # | Test | What it covers |
|---|---|---|
| 26 | `POST /api/reports stores a report…` | Valid workload → 10-char id, stored result, no email/company in the public record |
| 27 | `POST /api/reports rejects out-of-range input` | 400 on 9,999,999 input tokens |
| 28 | `POST /api/lead stores a lead…` | Lead saved for an existing report; honeypot submission stores nothing; unknown report → 404 |
| 29 | `POST /api/lead rate-limits one IP` | 5 OK, then 429 |
| 30 | `POST /api/intake falls back when AI is not configured` | Returns `fallback: true`, no crash |

## Not covered (honestly)

- The React UI (no component or E2E tests; verified manually in a browser during development).
- The Supabase store (`SupabaseStore`); the routes are tested only against the in-memory store. The SQL functions in `supabase/schema.sql` have not been executed in CI.
- A live LLM call (mocked only).
