# MODEL_TIERS.md

How models are grouped into quality tiers, why, and where judgment was used.

## Read this first: what the evidence is and is not

Tiers are a **screening heuristic**, not a benchmark result. The placements below rest on each provider's own published positioning of the model (its model page or pricing page, fetched 2026-12-15) plus its place in that provider's price ladder. **I did not pull numeric benchmark scores for the 2026 models**, so I have not claimed any. The public leaderboards below are where a reader should cross-check a placement; the app tells users to run an eval on their own data before switching.

Cross-check sources (not used to derive scores here):
- Artificial Analysis model leaderboard: https://artificialanalysis.ai/leaderboards/models
- LMArena text leaderboard: https://lmarena.ai/leaderboard
- SWE-bench (code / agentic): https://www.swebench.com

## The three tiers and how a requirement maps onto them

| Tier | Meaning | User requirement that accepts it |
|---|---|---|
| `frontier` | The provider's top reasoning model | "Must stay frontier", "Good enough", "Cheapest" |
| `strong` | Capable general model, one step below the provider's top | "Good enough", "Cheapest" |
| `efficient` | Small, high-volume model | "Cheapest" only (and "Good enough" is not offered it) |

Rules in code (`tierFor` in `src/lib/models.ts`):
1. A model's `baseTier` applies to every task type.
2. **Exception:** `efficient` models are treated as `strong` for **classification / extraction**, because providers position their small models for exactly that work (sources below). They stay `efficient` for chat, summarisation, code, RAG and agentic.

So "good enough" for a chat line will never be moved onto a small model, but "good enough" for an extraction line may be.

## Placements

| Model | Base tier | Source for the placement | Judgment? |
|---|---|---|---|
| Claude Fable 5.2 | frontier | Anthropic pricing page: "For demanding reasoning and long-horizon agentic work" — https://platform.claude.com/docs/en/about-claude/pricing | Low |
| Claude Opus 5.5 | frontier | Same page: "For long-running agentic coding and knowledge work" | Medium: could be `strong`; kept frontier because Anthropic lists it above Sonnet and as its agentic-coding model |
| Claude Sonnet 5.5 | strong | Same page: "The best combination of speed and intelligence" | Low |
| Claude Haiku 5.5 | efficient | Same page: "For high-volume, latency-sensitive tasks such as classification, extraction, and routing" | Low; this sentence is also the source of the extraction exception |
| GPT-6.3 Astra | frontier | OpenAI pricing page lists it first under "Flagship models" at the highest price — https://developers.openai.com/api/docs/pricing | Medium: OpenAI's page does not describe tiers in words; placement from its own ordering and price |
| GPT-6.2 Sol, GPT-6.1 Terra | strong | Same table: mid price rungs below Astra | **High**: names/price ladder only |
| GPT-6 Luna | efficient | Same table: lowest price rung ($0.10 in) | Medium |
| Gemini 4 Carbon | frontier | Google pricing page: "Our most capable reasoning model, built for complex software engineering, deep mathematical and scientific problem solving…" — https://ai.google.dev/gemini-api/docs/pricing | Low |
| Gemini 4 Hydrogen | strong | Same page: "…speed and efficiency for everyday coding and agentic workflows" | Medium |
| Gemini 3.1 Flash-Lite | efficient | Same page: lowest-priced current text model in the Flash-Lite line (the newer 3.5 Flash-Lite is described as "cost-efficient, optimized for high-volume agentic tasks, translation, and simple data processing") | Medium: I used the cheaper, older Lite model |
| Mistral Large 4 | strong | Mistral docs: "Our most capable model for agentic coding and cybersecurity" — https://docs.mistral.ai/models/overview | **High**: it is Mistral's top model but I rank it `strong`, not `frontier`, because its price ($0.7/$2.1) sits an order of magnitude below the other flagships. This is a deliberate conservative call: it makes "must stay frontier" exclude Mistral |
| Mistral Small 4 | efficient | Docs: "Hybrid model unifying instruct, reasoning, and coding in a single efficient model" | Medium |
| Ministral 3 (3B) | efficient | Docs: "A tiny and efficient model" | Low |
| DeepSeek V4 Pro | strong | DeepSeek pricing page lists Pro vs Flash by price only — https://api-docs.deepseek.com/quick_start/pricing | **High**: no positioning text on the page |
| DeepSeek V4.1 Flash | efficient | Same page | Medium |
| Kimi K3.1 Pro (open weights) | strong | Together pricing page: priced as its top open model in the serverless table — https://www.together.ai/pricing | **High** |
| GLM-5.3 (open weights) | strong | Same page; Mistral's docs describe GLM-5.x as agent-oriented open-weight models | **High** |
| GLM-5.3-Flash (open weights) | efficient | Same page; Mistral docs: "optimized for agentic workflows and visual coding" (a Flash model) | Medium |

## Where judgment was used (the honest list)

1. **No third-party scores.** Every placement is vendor positioning plus price rung. A vendor's marketing is not a benchmark.
2. **Open-weight and DeepSeek `strong`.** They could plausibly be `frontier` on some tasks (the vendors claim so). Keeping them `strong` means a user who says "must stay frontier" is never told to move to them. This errs toward under-claiming savings.
3. **Mistral Large 4 is `strong`, not `frontier`** (see above).
4. **One task exception only** (classification / extraction). I did not add task-specific demotions for code or agentic work because I had no source for them; adding unsourced adjustments would look rigorous without being so.
5. **Tokenizer differences** (Anthropic notes its newer tokenizer produces about 30% more tokens for the same text) are not modelled: token counts are taken as entered.

## What would make this stronger

Replace the table above with a per-task score pulled from a named leaderboard snapshot (with date and URL per cell), and set a numeric threshold per tier. The structure in `models.ts` already supports a per-task override; only data is missing.
