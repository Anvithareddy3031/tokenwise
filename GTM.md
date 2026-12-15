# GTM.md

*Assumptions are labelled. Nothing here is measured yet.*

## Exact target user

**The founding engineer or first "AI platform" hire at a Series A–B SaaS company (20–150 people) whose LLM API bill just crossed $5K–$40K a month**, and who now has to explain it to a CFO or CEO. Secondary: the engineering manager at the same company who owns the "reduce COGS" OKR.

Not "AI startups". Not hobbyists below ~$500/month (the tool will honestly tell them they're efficient, which is fine for brand but not pipeline).

## The moment they need it

Three triggers, each with a search query:
1. **The invoice jump.** The month-end bill is 2–3x the last one after a feature launch. They search: "why is my openai bill so high", "reduce LLM costs", "claude api cost optimization".
2. **The finance question.** "Gross margin on the AI feature is 40%. Can we get it to 60%?" They search: "LLM cost calculator", "gpt vs claude vs gemini cost per request".
3. **The new model release.** A provider cuts prices or ships a cheaper tier and someone asks "should we switch?" They search: "is [model] cheaper than [model]", "prompt caching savings calculator".

## Where they spend time online (specific)

- **Hacker News** ("Show HN" and the comment sections of pricing-change threads), **r/LocalLLaMA**, **r/ChatGPTCoding**, **r/SaaS**.
- **X**: the lists of people who post LLM pricing charts and eval results; reply under pricing-change posts from the providers' developer accounts.
- **Newsletters**: Latent Space, Ben's Bites, TLDR AI, The Pragmatic Engineer (cost-engineering pieces), Import AI.
- **Discord/Slack**: Latent Space Discord, the LangChain and LlamaIndex community servers, MLOps Community Slack, Indie Hackers.
- **Founder communities**: Y Combinator's Bookface (if reachable via a friend), On Deck alumni groups.

## First 100 users in 30 days, no paid budget

1. **Week 1 – Build in public + one real number (target 25 users).** Post a short X thread with a real, anonymised report ("a 400K-request/month support bot: $3,800 → $610"), link the live tool. Share the same on r/SaaS and Indie Hackers. Ask 10 founders I already know to run their own stack and post the share card.
2. **Week 2 – Show HN (target 40 users).** Title: "Show HN: Tokenwise – paste your LLM workload, see what a cheaper setup would cost". The HN angle is the transparency: every price links to the official page, the maths is open-source, AI is used only for form-filling. Be in the comments for 6 hours.
3. **Week 3 – Pricing-change reply loop (target 20 users).** Each time a provider changes pricing, post "here's what it does to a typical RAG app / support bot" with a shareable report. This is the recurring content that the price-alert list feeds.
4. **Week 4 – Newsletter pitches (target 15 users).** Send 8 personalised pitches to newsletter authors with a ready-made chart for their audience ("the cheapest model that meets a 'good enough' bar, by task").
5. **Every week:** 10 cold DMs to engineers who publicly complained about an LLM bill, offering to run their numbers for them and send the report link.

## One channel only Meterline could use

**The invoice itself.** Meterline sees committed-capacity customers' real usage, so it can offer prospects "upload last month's usage CSV and we'll show your actual levers" and publish an **anonymised, aggregate benchmark** ("median Series-A support bot spends X% of its bill on a prefix that could be cached") that no one else has. A competitor calculator can only guess at workload shapes; Meterline can show real distributions, which makes the share cards credible and linkable.

## What good week-1 numbers look like

*(Targets, not predictions.)*
- 300 unique visitors, 40% start the form (120), 60% of starters reach a report (~70 reports).
- 15% of reports leave an email (~10), 1–2 with savings > $1K/month, 1 call booked.
- At least 10 shared report URLs visited by someone other than the creator (the loop is working).
- Qualitative: 3 replies of the form "I didn't know about X" (caching, batch, routing).

If reports are high but emails near zero, the email ask is wrong; if visitors are high but starts are low, the hero is wrong.
