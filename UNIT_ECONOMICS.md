# UNIT_ECONOMICS.md

*Every figure below is an assumption I chose to make the model explicit. None comes from Meterline's books. Change the inputs and the conclusion should move with them.*

## What a converted customer is worth to Meterline

Meterline sells committed-capacity pricing (a flat ~20% off list in this tool's model). Assumptions:

- A customer that comes through this tool is typically a **$15K/month LLM spender** (the tool's lead form targets reports with > $1K/month savings; the median such report in my head is a $15K/month bill).
- They commit **70% of spend**: $10.5K/month under contract, **$126K/year** contract value.
- Meterline's **gross margin on committed spend: 8%** of contract value (resale margin is thin; the 20% discount is funded by provider volume discounts). Gross profit ≈ **$10K/year**.
- Add **service revenue / software fee** of $1K/month: +$12K/year at ~80% margin ≈ $9.6K.
- Average life **2 years**, 15% annual churn on the commit (assume 1.8 years effective).

**Lifetime gross profit per customer ≈ (10.1K + 9.6K) × 1.8 ≈ $35K.** Round to **$30K** to be conservative.

## Customer acquisition cost by channel (no paid budget, time priced at $75/hour)

| Channel | Time per month | Expected reports → qualified leads | CAC |
|---|---|---|---|
| Show HN + comments | 12 h | 40 reports → 3 qualified leads | $300 per lead |
| X threads + reply loop | 16 h | 25 reports → 2 leads | $600 per lead |
| Newsletter pitches | 10 h | 15 reports → 1 lead | $750 per lead |
| Founder DMs / manual report offers | 20 h | 10 reports → 3 leads | $500 per lead |
| Share-card loop (organic) | ~0 marginal | 1 new report per 8 shares | ≈ $0 |

Blended cost per **qualified lead** (report with > $1K/month savings and an email): about **$480** (total $4,350 of time ÷ 9 leads).

## Conversion rates needed

Funnel: qualified lead → call booked → paying customer.

- Break-even at **LTV:CAC = 3** needs CAC ≤ $10K per paying customer.
- With $480 per lead, that allows **~21 leads per customer** → **lead→customer ≥ 4.8%**.
- Split as **lead→call 25%** and **call→customer 19%** (≈ 4.8%). A 25% booking rate is plausible because the lead already saw a dollar figure; 19% call→close is typical for a technical B2B sale with an obvious ROI.
- If lead→call is only 10% or call→close only 8%, blended CAC per customer rises above $20K and the channel mix has to shift to the share-card loop.

## What has to be true for $1M ARR in 18 months

$1M ARR in *Meterline revenue* terms: contracts are $126K/year each, but Meterline's revenue is the software fee + margin, call it **$22K/year per customer** (8% of $126K plus $12K). That means **≈ 45 customers**.

Working backwards at ~4.5% lead→customer: **1,000 qualified leads**. At roughly 30% of emails being qualified: **3,300 email captures**. At 15% of reports leaving an email: **22,000 reports**. At 60% of form-starters finishing: **37,000 starters**; at 40% of visitors starting: **~92,000 visitors** over 18 months, or **~5,100 a month**.

That is aggressive but not absurd *if* share loops work: each report must drive about 0.3 additional reports. If the loop is dead (0 new reports per share), the same funnel needs ~3x the visitors, i.e. paid acquisition, and CAC goes to roughly $1,500 per lead and the economics above break.

The three things that would have to be true: (1) lead→call ≥ 25%, (2) the share loop's viral coefficient ≥ 0.3, (3) the 8% margin on committed spend actually holds at $15K/month customers. I'm least sure of (3); it is the first thing to ask Meterline for.
