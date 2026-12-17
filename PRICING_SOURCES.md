# PRICING_SOURCES.md

Every price in the cost engine (`src/lib/models.ts`), the official page it came from, and the date it was checked.
All figures are USD per 1 million tokens, standard list price. A cache write price equal to the input price means there is no write premium.

> Generated from `src/lib/models.ts` by `npm run docs:pricing`. A test fails if a model or price in code is missing here.

## Anthropic

- Claude Fable 5.2 (`claude-fable-5-2`): input $8 / output $40 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15
- Prompt caching, Claude Fable 5.2: write $10 / read $0.2 per 1M tokens, TTL assumed 5 min — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15
- Batch, Claude Fable 5.2: 50% off input and output — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15
- Claude Opus 5.5 (`claude-opus-5-5`): input $4 / output $20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15
- Prompt caching, Claude Opus 5.5: write $5 / read $0.2 per 1M tokens, TTL assumed 5 min — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15
- Batch, Claude Opus 5.5: 50% off input and output — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15
- Claude Sonnet 5.5 (`claude-sonnet-5-5`): input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15
- Prompt caching, Claude Sonnet 5.5: write $2.5 / read $0.1 per 1M tokens, TTL assumed 5 min — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15
- Batch, Claude Sonnet 5.5: 50% off input and output — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15
- Claude Haiku 5.5 (`claude-haiku-5-5`): input $0.1 / output $0.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15
- Prompt caching, Claude Haiku 5.5: write $0.125 / read $0.01 per 1M tokens, TTL assumed 5 min — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15
- Batch, Claude Haiku 5.5: 50% off input and output — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15

## OpenAI

- GPT-6.3 Astra (`gpt-6.3-astra`): input $8 / output $40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
- Prompt caching, GPT-6.3 Astra: write $10 / read $0.4 per 1M tokens, TTL assumed 30 min — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
- Batch, GPT-6.3 Astra: 50% off input and output — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
- GPT-6.2 Sol (`gpt-6.2-sol`): input $2 / output $10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
- Prompt caching, GPT-6.2 Sol: write $2.5 / read $0.1 per 1M tokens, TTL assumed 30 min — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
- Batch, GPT-6.2 Sol: 50% off input and output — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
- GPT-6.1 Terra (`gpt-6.1-terra`): input $1 / output $5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
- Prompt caching, GPT-6.1 Terra: write $1.25 / read $0.05 per 1M tokens, TTL assumed 30 min — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
- Batch, GPT-6.1 Terra: 50% off input and output — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
- GPT-6 Luna (`gpt-6-luna`): input $0.1 / output $0.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
- Prompt caching, GPT-6 Luna: write $0.125 / read $0.01 per 1M tokens, TTL assumed 30 min — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
- Batch, GPT-6 Luna: 50% off input and output — https://developers.openai.com/api/docs/pricing — checked 2026-12-15

## Google (Gemini)

- Gemini 4 Carbon (`gemini-4-carbon`): input $4 / output $20 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-15
- Prompt caching, Gemini 4 Carbon: write $4 / read $0.2 per 1M tokens, TTL assumed 5 min — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-15
- Batch, Gemini 4 Carbon: 50% off input and output — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-15
- Gemini 4 Hydrogen (`gemini-4-hydrogen`): input $1.5 / output $7.5 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-15
- Prompt caching, Gemini 4 Hydrogen: write $1.5 / read $0.075 per 1M tokens, TTL assumed 5 min — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-15
- Batch, Gemini 4 Hydrogen: 50% off input and output — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-15
- Gemini 3.1 Flash-Lite (`gemini-3.1-flash-lite`): input $0.25 / output $1.5 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-15
- Prompt caching, Gemini 3.1 Flash-Lite: write $0.25 / read $0.025 per 1M tokens, TTL assumed 5 min — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-15
- Batch, Gemini 3.1 Flash-Lite: 50% off input and output — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-15

## Mistral

- Mistral Large 4 (`mistral-large-4`): input $0.7 / output $2.1 per 1M tokens — https://docs.mistral.ai/models/mistral-large-4-0 — checked 2026-12-15
- Prompt caching, Mistral Large 4: write $0.7 / read $0.07 per 1M tokens (read price assumed, see notes), TTL assumed 5 min — https://docs.mistral.ai/models/mistral-large-4-0 — checked 2026-12-15
- Batch, Mistral Large 4: 50% off input and output — https://docs.mistral.ai/models/mistral-large-4-0 — checked 2026-12-15
- Mistral Small 4 (`mistral-small-4`): input $0.15 / output $0.6 per 1M tokens — https://docs.mistral.ai/models/mistral-small-4-0-26-03 — checked 2026-12-15
- Prompt caching, Mistral Small 4: write $0.15 / read $0.015 per 1M tokens (read price assumed, see notes), TTL assumed 5 min — https://docs.mistral.ai/models/mistral-small-4-0-26-03 — checked 2026-12-15
- Batch, Mistral Small 4: 50% off input and output — https://docs.mistral.ai/models/mistral-small-4-0-26-03 — checked 2026-12-15
- Ministral 3 (3B) (`ministral-3-3b`): input $0.1 / output $0.1 per 1M tokens — https://docs.mistral.ai/models/ministral-3-3b-25-12 — checked 2026-12-15
- Prompt caching, Ministral 3 (3B): write $0.1 / read $0.01 per 1M tokens (read price assumed, see notes), TTL assumed 5 min — https://docs.mistral.ai/models/ministral-3-3b-25-12 — checked 2026-12-15
- Batch, Ministral 3 (3B): 50% off input and output — https://docs.mistral.ai/models/ministral-3-3b-25-12 — checked 2026-12-15

## DeepSeek

- DeepSeek V4 Pro (`deepseek-v4-pro`): input $1.32 / output $3.96 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-15
- Prompt caching, DeepSeek V4 Pro: write $1.32 / read $0.044 per 1M tokens, TTL assumed 5 min — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-15
- Batch, DeepSeek V4 Pro: no batch price found — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-15
- DeepSeek V4.1 Flash (`deepseek-flash`): input $0.3 / output $1.2 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-15
- Prompt caching, DeepSeek V4.1 Flash: write $0.3 / read $0.006 per 1M tokens, TTL assumed 5 min — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-15
- Batch, DeepSeek V4.1 Flash: no batch price found — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-15

## Open-weight on Together AI

- Kimi K3.1 Pro (open weights) (`kimi-k3.1-pro`): input $2 / output $10 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-15
- Prompt caching, Kimi K3.1 Pro (open weights): write $2 / read $0.2 per 1M tokens, TTL assumed 5 min — https://www.together.ai/pricing — checked 2026-12-15
- Batch, Kimi K3.1 Pro (open weights): no batch price found — https://www.together.ai/pricing — checked 2026-12-15
- GLM-5.3 (open weights) (`glm-5.3`): input $1.26 / output $3.96 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-15
- Prompt caching, GLM-5.3 (open weights): write $1.26 / read $0.234 per 1M tokens, TTL assumed 5 min — https://www.together.ai/pricing — checked 2026-12-15
- Batch, GLM-5.3 (open weights): no batch price found — https://www.together.ai/pricing — checked 2026-12-15
- GLM-5.3-Flash (open weights) (`glm-5.3-flash`): input $0.15 / output $0.5 per 1M tokens — https://www.together.ai/pricing — checked 2026-12-15
- Prompt caching, GLM-5.3-Flash (open weights): write $0.15 / read $0.03 per 1M tokens, TTL assumed 5 min — https://www.together.ai/pricing — checked 2026-12-15
- Batch, GLM-5.3-Flash (open weights): no batch price found — https://www.together.ai/pricing — checked 2026-12-15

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
