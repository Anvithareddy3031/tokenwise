# Tokenwise

Tokenwise is a free web app that turns a description of your LLM workload into a source-backed cost report: what you spend today, which cheaper models would meet your quality bar, which pricing levers (caching, batch, routing) you're missing, and your monthly and annual savings. It's for engineers and founders whose LLM bill has become a line item someone asks about, and it's a lead-generation tool for Meterline (committed-capacity pricing on LLM APIs).

- **Live demo:** https://tokenwise-zeta.vercel.app
- **Demo video:** [watch the demo](https://tokenwise-zeta.vercel.app/demo.mp4) (84 seconds, captions, no sound)
- **Screenshots:** below

> **Honest status.** The app builds, lints, type-checks and passes 30 tests; it is deployed on Vercel. Lighthouse mobile Performance on the live site, five runs on 2026-12-17 after the form was deferred: **96 median (84, 93, 96, 99, 99)**; the median before was 82. Accessibility 100 and Best Practices 100 on the same day. Supabase is connected, and on the live site saving a report, opening its share link and image, and storing a lead were tested on 2026-12-17. No real email has been sent, and the AI intake has only been run against mocked provider responses (and with the key unset, which exercises the fallback). See `BUILD_LOG.md` and `TESTS.md` for the detail.

## Screenshots

| Landing page and workload form | Report |
| --- | --- |
| ![Landing page](docs/screenshots/landing.png) | ![Savings report](docs/screenshots/report.png) |

| Report on a phone-width screen | Share card (social preview) |
| --- | --- |
| ![Report on a narrow screen](docs/screenshots/report-mobile.png) | ![Share card](docs/screenshots/share-card.png) |

## Quick start

```powershell
npm install
copy .env.example .env.local   # all keys optional locally
npm run dev                     # http://localhost:3000
```

With no env vars the app works fully **except**: AI intake falls back to the manual form, nothing is emailed, and reports live in memory (lost on restart; fine for development).

```powershell
npm test            # 30 tests
npm run lint
npm run typecheck
npm run build
npm run docs:pricing   # regenerate PRICING_SOURCES.md from src/lib/models.ts
```

### Environment variables

| Variable | Required for | Notes |
|---|---|---|
| `ANTHROPIC_API_KEY` | AI intake | Server only. Unset = manual form only. Set a **spend limit on the key itself** in the provider console as a second backstop. |
| `INTAKE_MODEL` | AI intake | Default `claude-haiku-5-5` |
| `LLM_DAILY_CAP_USD` | AI intake | Default 3; hard-clamped to 4.5 in code |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Production | Reports, leads, rate limits and spend cap. Run `supabase/schema.sql` first. **Without these, serverless instances do not share state and share links will 404.** |
| `RESEND_API_KEY`, `EMAIL_FROM` | Email | Unset = lead is stored, email skipped |
| `NEXT_PUBLIC_SITE_URL` | Production | Absolute URL used in share links and Open Graph tags |
| `IP_HASH_SALT` | Production | Random string; IPs are hashed before being used as rate-limit keys |

No secret is in the repo or the client bundle (`.env*` is git-ignored; only `NEXT_PUBLIC_SITE_URL` reaches the browser).

### Deploy (Vercel)

1. Create a Supabase project, run `supabase/schema.sql` in the SQL editor.
2. Import the repo into Vercel (framework: Next.js, default build).
3. Add the environment variables above. Verify a domain in Resend and set `EMAIL_FROM`.
4. Set `NEXT_PUBLIC_SITE_URL` to the deployed URL and redeploy.
5. Run Lighthouse (mobile) on the deployed URL; the brief's targets are Performance ≥ 85, Accessibility ≥ 90, Best Practices ≥ 90 (see status above).

## Decisions

1. **The AI only fills the form; code does all the maths.** Costs and recommendations are deterministic, unit-tested and reproducible. The cost is that intake can't do clever things like "recommend a model", the benefit is that no number on a shared report depends on a model's mood.
2. **Report is a stored snapshot, not recomputed on view.** A shared link keeps meaning what it said when it was shared, even after prices change. The cost is that old reports go stale; the price-alert signup is the answer to that.
3. **Chose the recommended model by *post-lever* cost, then priced levers on it.** Picking by list price would miss a model with excellent caching; applying caching to the model being *replaced* would double-count. The cost is a slightly more complex engine and the engine's savings figures being less flattering than naive ones.
4. **Under-claim on quality, over-explain on assumptions.** Open-weight and DeepSeek models are `strong`, never `frontier`; routing is off for "must stay frontier"; "already efficient" and "your current model is below your bar" are first-class outcomes. The cost is smaller headline numbers; the benefit is that an engineer who manages a budget can't dismiss the report on the first line.
5. **Supabase over REST with SQL functions for counters, in-memory fallback for dev.** Atomic "check-then-increment" belongs in the database. The cost is a hard dependency in production and an in-memory mode that can mask misconfiguration, which is why the README says so loudly.
6. **Committed-capacity discount shown separately.** It is Meterline's offer, not something a visitor can do alone, so it's a distinct bar and a distinct headline number rather than folded into "savings".

## Repo map

```
src/lib/models.ts     price + tier catalogue (every price sourced in PRICING_SOURCES.md)
src/lib/engine.ts     deterministic cost engine
src/lib/schema.ts     zod schemas (form, LLM output, lead)
src/lib/intake.ts     LLM call + validation + failure types
src/lib/store.ts      Supabase/in-memory storage, rate limit, spend cap
src/app/api/*         intake, reports, lead
src/app/r/[id]/*      public report page + Open Graph image
supabase/schema.sql   tables + atomic counter functions
```

Other required docs: `ARCHITECTURE.md`, `BUILD_LOG.md`, `RETRO.md`, `TESTS.md`, `PRICING_SOURCES.md`, `MODEL_TIERS.md`, `PROMPTS.md`, `GTM.md`, `UNIT_ECONOMICS.md`, `CUSTOMER_CONVERSATIONS.md` (template, awaiting real conversations), `LANDING_COPY.md`, `METRICS.md`.

## Bonus features

None built. The architecture leaves room for each (see `ARCHITECTURE.md`, "10,000 reports a day").
