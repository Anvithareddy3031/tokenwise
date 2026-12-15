# PRICING_SOURCES.md

Every price in the cost engine (`src/lib/models.ts`), the official page it came from, and the date it was checked.
All figures are USD per 1 million tokens, standard (non-batch, non-priority) list price. Checked **2026-12-15**.

> Generated from `src/lib/models.ts` by `npm run docs:pricing`. A test fails if a model exists in code but is missing here.

| Provider | Model id | Model | Input | Output | Cache read | Cache write | Cache TTL assumed | Batch discount | Source | Checked |
|---|---|---|---|---|---|---|---|---|---|---|
| Anthropic | `claude-fable-5-2` | Claude Fable 5.2 | $8 | $40 | $0.2 | $10 | 5 min | 50% | https://platform.claude.com/docs/en/about-claude/pricing | 2026-12-15 |
| Anthropic | `claude-opus-5-5` | Claude Opus 5.5 | $4 | $20 | $0.2 | $5 | 5 min | 50% | https://platform.claude.com/docs/en/about-claude/pricing | 2026-12-15 |
| Anthropic | `claude-sonnet-5-5` | Claude Sonnet 5.5 | $2 | $10 | $0.1 | $2.5 | 5 min | 50% | https://platform.claude.com/docs/en/about-claude/pricing | 2026-12-15 |
| Anthropic | `claude-haiku-5-5` | Claude Haiku 5.5 | $0.1 | $0.5 | $0.01 | $0.125 | 5 min | 50% | https://platform.claude.com/docs/en/about-claude/pricing | 2026-12-15 |
| OpenAI | `gpt-6.3-astra` | GPT-6.3 Astra | $8 | $40 | $0.4 | $10 | 30 min | 50% | https://developers.openai.com/api/docs/pricing | 2026-12-15 |
| OpenAI | `gpt-6.2-sol` | GPT-6.2 Sol | $2 | $10 | $0.1 | $2.5 | 30 min | 50% | https://developers.openai.com/api/docs/pricing | 2026-12-15 |
| OpenAI | `gpt-6.1-terra` | GPT-6.1 Terra | $1 | $5 | $0.05 | $1.25 | 30 min | 50% | https://developers.openai.com/api/docs/pricing | 2026-12-15 |
| OpenAI | `gpt-6-luna` | GPT-6 Luna | $0.1 | $0.5 | $0.01 | $0.125 | 30 min | 50% | https://developers.openai.com/api/docs/pricing | 2026-12-15 |
| Google (Gemini) | `gemini-4-carbon` | Gemini 4 Carbon | $4 | $20 | $0.2 | = input (no premium) | 5 min | 50% | https://ai.google.dev/gemini-api/docs/pricing | 2026-12-15 |
| Google (Gemini) | `gemini-4-hydrogen` | Gemini 4 Hydrogen | $1.5 | $7.5 | $0.075 | = input (no premium) | 5 min | 50% | https://ai.google.dev/gemini-api/docs/pricing | 2026-12-15 |
| Google (Gemini) | `gemini-3.1-flash-lite` | Gemini 3.1 Flash-Lite | $0.25 | $1.5 | $0.025 | = input (no premium) | 5 min | 50% | https://ai.google.dev/gemini-api/docs/pricing | 2026-12-15 |
| Mistral | `mistral-large-4` | Mistral Large 4 | $0.7 | $2.1 | $0.07 | = input (no premium) | 5 min | 50% | https://docs.mistral.ai/models/mistral-large-4-0 | 2026-12-15 |
| Mistral | `mistral-small-4` | Mistral Small 4 | $0.15 | $0.6 | $0.015 | = input (no premium) | 5 min | 50% | https://docs.mistral.ai/models/mistral-small-4-0-26-03 | 2026-12-15 |
| Mistral | `ministral-3-3b` | Ministral 3 (3B) | $0.1 | $0.1 | $0.01 | = input (no premium) | 5 min | 50% | https://docs.mistral.ai/models/ministral-3-3b-25-12 | 2026-12-15 |
| DeepSeek | `deepseek-v4-pro` | DeepSeek V4 Pro | $1.32 | $3.96 | $0.044 | = input (no premium) | 5 min | none found | https://api-docs.deepseek.com/quick_start/pricing | 2026-12-15 |
| DeepSeek | `deepseek-flash` | DeepSeek V4.1 Flash | $0.3 | $1.2 | $0.006 | = input (no premium) | 5 min | none found | https://api-docs.deepseek.com/quick_start/pricing | 2026-12-15 |
| Open-weight on Together AI | `kimi-k3.1-pro` | Kimi K3.1 Pro (open weights) | $2 | $10 | $0.2 | = input (no premium) | 5 min | none found | https://www.together.ai/pricing | 2026-12-15 |
| Open-weight on Together AI | `glm-5.3` | GLM-5.3 (open weights) | $1.26 | $3.96 | $0.234 | = input (no premium) | 5 min | none found | https://www.together.ai/pricing | 2026-12-15 |
| Open-weight on Together AI | `glm-5.3-flash` | GLM-5.3-Flash (open weights) | $0.15 | $0.5 | $0.03 | = input (no premium) | 5 min | none found | https://www.together.ai/pricing | 2026-12-15 |

## Notes and judgment calls on prices

- **Anthropic**: model table, 5-minute cache write (1.25x input) and cache-hit prices come from the pricing page. The Batch API is "a 50 percent discount on both input and output tokens". Haiku 5.5 is priced by prompt length ($0.10/$0.50 up to 100K tokens, $0.50/$2.50 above), so the form caps input at 100,000 tokens per request.
- **OpenAI**: "Short context" Standard rates (up to 272K input tokens), the "cached input" and "30m write" columns, and the Batch table (50% of Standard). Rates above 272K input are higher; the 100K input cap keeps that out of scope.
- **Google**: "Standard" paid-tier rates. Gemini caching is implicit (no write fee), so write = input price. The "Batch" table is exactly 50% of Standard. Gemini 3.1 Flash-Lite input shown is the text/image/video rate (audio is double). Gemini 3.8 Flash has a scheduled price rise on 1 Jan 2027, so it is deliberately left out of the catalogue.
- **Mistral**: input/output come from each model's page on docs.mistral.ai. The pricing page says cached input tokens "reduce input cost by up to 90%" and batch "reduces the price by 50%". We assume the full 90% (cache read = 0.1x) and no write premium. **This is an assumption**, flagged in the app. The pricing page also quotes Large at $0.5/$1.5 as an example, which disagrees with the Large 4 model page ($0.7/$2.1); we use the model page because it is the more specific source.
- **DeepSeek**: peak-hour rates (01:00-04:00 and 06:00-10:00 UTC, Mon-Fri). Off-peak is half, so savings from moving to DeepSeek are conservative. Cache-hit price is from the same table. No batch API appears on the pricing page. DeepSeek lists two models, so it has no separate "mid".
- **Open-weight on Together AI (serverless)**: Kimi K3.1 Pro, GLM-5.3 and GLM-5.3-Flash from the "Serverless Inference" table (input, cached input, output). No batch discount is listed there, so none is assumed. The Llama rows on that page are fine-tuning prices, not inference prices, so Llama is not in the catalogue.
- **Groq** was the other candidate host. Its public pricing page no longer lists per-model prices (it redirects to the marketing home page), so no Groq prices are used.
- Not modelled: Priority/Fast tiers, regional-processing uplifts (e.g. Anthropic's 1.1x US-only inference), free tiers, volume discounts, grounding/search tool fees, image/audio tokens.
- Cache TTL is the shortest standard TTL each provider documents (Anthropic 5 min, OpenAI 30 min, others assumed 5 min). It only affects how many cache writes a month needs.
