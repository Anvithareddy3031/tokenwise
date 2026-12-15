# METRICS.md

## North Star metric

**Qualified shared reports per week**: reports with savings of at least $1,000/month that either (a) left an email or (b) were opened by at least one visitor other than the creator.

Why this one: people use a cost calculator a few times a year, so activity-based metrics (DAU, sessions) say nothing. What matters is the number of high-intent, high-spend companies who both **gave Meterline a way to reach them** and **pulled in more of the same kind of person**. A report that is big, captured, or shared is worth something; one that is none of those isn't.

## Three input metrics

1. **Report completion rate** = reports created ÷ form starts. Measures whether the form and the AI intake are painless. (Target ≥ 55%.)
2. **Email capture rate on big-savings reports** = emails ÷ reports with ≥ $1K/month savings. Measures whether the results page earns the ask. (Target ≥ 20%.)
3. **Share-driven visits per report** = visits to `/r/[id]` from someone other than the creator ÷ reports. Measures the growth loop. (Target ≥ 0.3, which is also what the $1M ARR maths in UNIT_ECONOMICS.md assumes.)

A supporting guard-rail metric: **honest-efficient rate** (share of reports saying "already efficient"). If it is near 0%, the engine is probably over-claiming savings.

## What I'd instrument first

1. A `form_started` / `report_created` / `report_viewed` (with `is_creator` flag) / `lead_submitted` / `call_requested` event set, stored in the same Postgres as reports. Server-side events only: no third-party analytics script, which also protects the Lighthouse score and the "no data leaves" promise in the FAQ.
2. AI intake outcomes: `intake_ok`, `intake_fallback{reason}`, spend-cap-hit counts. This tells me whether the AI feature is earning its cost, and whether the cap is too tight.
3. Savings distribution per report (histogram), to see how many visitors are truly big-spenders.
4. UTM source on the first page view, saved on the report row, so each channel's CAC can be computed.

## The number that would change my direction

**If, after ~500 reports, fewer than 3% of ≥$1K/month reports become a booked call**, the tool is generating curiosity, not pipeline. I would stop investing in distribution and change the product: gate the committed-capacity pitch behind a real usage-CSV import (higher intent, more precision), or reposition around price-change alerts and sell to the people on that list instead.

Second trigger: if **honest-efficient rate is over 60%**, most visitors are already optimised and the target user is wrong (too small, or already sophisticated): move up-market.
