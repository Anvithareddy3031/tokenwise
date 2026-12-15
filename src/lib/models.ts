/**
 * Model catalogue: prices and quality tiers.
 *
 * EVERY price here traces to an official page listed in PRICING_SOURCES.md (checked 2026-12-15).
 * Every tier placement is explained in MODEL_TIERS.md. Update both files when you change this one.
 */

export type ProviderId = "anthropic" | "openai" | "google" | "mistral" | "deepseek" | "together";
export type SizeClass = "flagship" | "mid" | "small";
export type Tier = "efficient" | "strong" | "frontier";
export type Task =
  | "chat"
  | "classification_extraction"
  | "summarisation"
  | "code_generation"
  | "rag_qa"
  | "agentic";
export type Quality = "frontier" | "good_enough" | "cheapest";

export const PRICES_CHECKED = "2026-12-15";

export interface ModelInfo {
  id: string;
  provider: ProviderId;
  name: string;
  size: SizeClass;
  /** USD per 1M tokens, standard (non-batch) list price. */
  inputPerM: number;
  outputPerM: number;
  /** USD per 1M tokens for a cache hit. */
  cacheReadPerM: number;
  /** USD per 1M tokens to write a cache entry (= inputPerM when the provider charges no premium). */
  cacheWritePerM: number;
  /** How long a cache entry lives; drives how many writes a month needs. */
  cacheTtlMin: number;
  /** Fractional discount on the batch/async API (0 = no batch API found on the pricing page). */
  batchDiscount: number;
  /** Quality tier before task adjustments. */
  baseTier: Tier;
  priceUrl: string;
  note?: string;
}

export const PROVIDERS: Record<ProviderId, { name: string; priceUrl: string }> = {
  anthropic: { name: "Anthropic", priceUrl: "https://platform.claude.com/docs/en/about-claude/pricing" },
  openai: { name: "OpenAI", priceUrl: "https://developers.openai.com/api/docs/pricing" },
  google: { name: "Google (Gemini)", priceUrl: "https://ai.google.dev/gemini-api/docs/pricing" },
  mistral: { name: "Mistral", priceUrl: "https://docs.mistral.ai/models/overview" },
  deepseek: { name: "DeepSeek", priceUrl: "https://api-docs.deepseek.com/quick_start/pricing" },
  together: { name: "Open-weight on Together AI", priceUrl: "https://www.together.ai/pricing" },
};

const a = PROVIDERS.anthropic.priceUrl;
const o = PROVIDERS.openai.priceUrl;
const g = PROVIDERS.google.priceUrl;
const t = PROVIDERS.together.priceUrl;
const d = PROVIDERS.deepseek.priceUrl;

export const MODELS: ModelInfo[] = [
  // ---- Anthropic (5m cache write = 1.25x input; batch = 50% off) ----
  { id: "claude-fable-5-2", provider: "anthropic", name: "Claude Fable 5.2", size: "flagship", inputPerM: 8, outputPerM: 40, cacheReadPerM: 0.2, cacheWritePerM: 10, cacheTtlMin: 5, batchDiscount: 0.5, baseTier: "frontier", priceUrl: a },
  { id: "claude-opus-5-5", provider: "anthropic", name: "Claude Opus 5.5", size: "flagship", inputPerM: 4, outputPerM: 20, cacheReadPerM: 0.2, cacheWritePerM: 5, cacheTtlMin: 5, batchDiscount: 0.5, baseTier: "frontier", priceUrl: a },
  { id: "claude-sonnet-5-5", provider: "anthropic", name: "Claude Sonnet 5.5", size: "mid", inputPerM: 2, outputPerM: 10, cacheReadPerM: 0.1, cacheWritePerM: 2.5, cacheTtlMin: 5, batchDiscount: 0.5, baseTier: "strong", priceUrl: a },
  { id: "claude-haiku-5-5", provider: "anthropic", name: "Claude Haiku 5.5", size: "small", inputPerM: 0.1, outputPerM: 0.5, cacheReadPerM: 0.01, cacheWritePerM: 0.125, cacheTtlMin: 5, batchDiscount: 0.5, baseTier: "efficient", priceUrl: a, note: "Price shown is for prompts up to 100K tokens." },
  // ---- OpenAI (30m cache write = 1.25x input; Batch API = 50% off) ----
  { id: "gpt-6.3-astra", provider: "openai", name: "GPT-6.3 Astra", size: "flagship", inputPerM: 8, outputPerM: 40, cacheReadPerM: 0.4, cacheWritePerM: 10, cacheTtlMin: 30, batchDiscount: 0.5, baseTier: "frontier", priceUrl: o },
  { id: "gpt-6.2-sol", provider: "openai", name: "GPT-6.2 Sol", size: "mid", inputPerM: 2, outputPerM: 10, cacheReadPerM: 0.1, cacheWritePerM: 2.5, cacheTtlMin: 30, batchDiscount: 0.5, baseTier: "strong", priceUrl: o },
  { id: "gpt-6.1-terra", provider: "openai", name: "GPT-6.1 Terra", size: "mid", inputPerM: 1, outputPerM: 5, cacheReadPerM: 0.05, cacheWritePerM: 1.25, cacheTtlMin: 30, batchDiscount: 0.5, baseTier: "strong", priceUrl: o },
  { id: "gpt-6-luna", provider: "openai", name: "GPT-6 Luna", size: "small", inputPerM: 0.1, outputPerM: 0.5, cacheReadPerM: 0.01, cacheWritePerM: 0.125, cacheTtlMin: 30, batchDiscount: 0.5, baseTier: "efficient", priceUrl: o },
  // ---- Google Gemini (implicit caching, no write fee; Batch = 50% off) ----
  { id: "gemini-4-carbon", provider: "google", name: "Gemini 4 Carbon", size: "flagship", inputPerM: 4, outputPerM: 20, cacheReadPerM: 0.2, cacheWritePerM: 4, cacheTtlMin: 5, batchDiscount: 0.5, baseTier: "frontier", priceUrl: g },
  { id: "gemini-4-hydrogen", provider: "google", name: "Gemini 4 Hydrogen", size: "mid", inputPerM: 1.5, outputPerM: 7.5, cacheReadPerM: 0.075, cacheWritePerM: 1.5, cacheTtlMin: 5, batchDiscount: 0.5, baseTier: "strong", priceUrl: g },
  { id: "gemini-3.1-flash-lite", provider: "google", name: "Gemini 3.1 Flash-Lite", size: "small", inputPerM: 0.25, outputPerM: 1.5, cacheReadPerM: 0.025, cacheWritePerM: 0.25, cacheTtlMin: 5, batchDiscount: 0.5, baseTier: "efficient", priceUrl: g, note: "Text/image/video input price." },
  // ---- Mistral (cache read assumed 0.1x: page says "up to 90%"; batch = 50% off) ----
  { id: "mistral-large-4", provider: "mistral", name: "Mistral Large 4", size: "flagship", inputPerM: 0.7, outputPerM: 2.1, cacheReadPerM: 0.07, cacheWritePerM: 0.7, cacheTtlMin: 5, batchDiscount: 0.5, baseTier: "strong", priceUrl: "https://docs.mistral.ai/models/mistral-large-4-0", note: "Cache read rate is an assumption (0.1x), see PRICING_SOURCES.md." },
  { id: "mistral-small-4", provider: "mistral", name: "Mistral Small 4", size: "mid", inputPerM: 0.15, outputPerM: 0.6, cacheReadPerM: 0.015, cacheWritePerM: 0.15, cacheTtlMin: 5, batchDiscount: 0.5, baseTier: "efficient", priceUrl: "https://docs.mistral.ai/models/mistral-small-4-0-26-03", note: "Cache read rate is an assumption (0.1x), see PRICING_SOURCES.md." },
  { id: "ministral-3-3b", provider: "mistral", name: "Ministral 3 (3B)", size: "small", inputPerM: 0.1, outputPerM: 0.1, cacheReadPerM: 0.01, cacheWritePerM: 0.1, cacheTtlMin: 5, batchDiscount: 0.5, baseTier: "efficient", priceUrl: "https://docs.mistral.ai/models/ministral-3-3b-25-12", note: "Cache read rate is an assumption (0.1x), see PRICING_SOURCES.md." },
  // ---- DeepSeek (peak-hour rates; off-peak is half; no batch API on the pricing page) ----
  { id: "deepseek-v4-pro", provider: "deepseek", name: "DeepSeek V4 Pro", size: "flagship", inputPerM: 1.32, outputPerM: 3.96, cacheReadPerM: 0.044, cacheWritePerM: 1.32, cacheTtlMin: 5, batchDiscount: 0, baseTier: "strong", priceUrl: d, note: "Peak-hour price; off-peak is 50% lower." },
  { id: "deepseek-flash", provider: "deepseek", name: "DeepSeek V4.1 Flash", size: "small", inputPerM: 0.3, outputPerM: 1.2, cacheReadPerM: 0.006, cacheWritePerM: 0.3, cacheTtlMin: 5, batchDiscount: 0, baseTier: "efficient", priceUrl: d, note: "Peak-hour price; off-peak is 50% lower." },
  // ---- Open-weight models on Together AI serverless (batch not listed on the pricing page) ----
  { id: "kimi-k3.1-pro", provider: "together", name: "Kimi K3.1 Pro (open weights)", size: "flagship", inputPerM: 2, outputPerM: 10, cacheReadPerM: 0.2, cacheWritePerM: 2, cacheTtlMin: 5, batchDiscount: 0, baseTier: "strong", priceUrl: t },
  { id: "glm-5.3", provider: "together", name: "GLM-5.3 (open weights)", size: "mid", inputPerM: 1.26, outputPerM: 3.96, cacheReadPerM: 0.234, cacheWritePerM: 1.26, cacheTtlMin: 5, batchDiscount: 0, baseTier: "strong", priceUrl: t },
  { id: "glm-5.3-flash", provider: "together", name: "GLM-5.3-Flash (open weights)", size: "small", inputPerM: 0.15, outputPerM: 0.5, cacheReadPerM: 0.03, cacheWritePerM: 0.15, cacheTtlMin: 5, batchDiscount: 0, baseTier: "efficient", priceUrl: t },
];

export const MODEL_BY_ID: Record<string, ModelInfo> = Object.fromEntries(MODELS.map((m) => [m.id, m]));

export const TIER_RANK: Record<Tier, number> = { efficient: 1, strong: 2, frontier: 3 };
export const REQUIRED_RANK: Record<Quality, number> = { cheapest: 1, good_enough: 2, frontier: 3 };

/**
 * Task-specific tier of a model. Judgment calls are documented in MODEL_TIERS.md.
 * Rule 1: small models are "strong" for classification/extraction (providers position them for it).
 * Everything else uses the base tier.
 */
export function tierFor(model: ModelInfo, task: Task): Tier {
  if (task === "classification_extraction" && model.baseTier === "efficient") return "strong";
  return model.baseTier;
}

export function meetsRequirement(model: ModelInfo, task: Task, quality: Quality): boolean {
  return TIER_RANK[tierFor(model, task)] >= REQUIRED_RANK[quality];
}

export const TASK_LABELS: Record<Task, string> = {
  chat: "Chat assistant",
  classification_extraction: "Classification / extraction",
  summarisation: "Summarisation",
  code_generation: "Code generation",
  rag_qa: "RAG / Q&A",
  agentic: "Agentic / multi-step",
};

export const QUALITY_LABELS: Record<Quality, string> = {
  frontier: "Must stay frontier",
  good_enough: "Good enough is fine",
  cheapest: "Cheapest that works",
};

/** Share of requests assumed "easy" enough for a small model. See ARCHITECTURE.md for the reasoning. */
export const ROUTING_EASY_SHARE: Record<Task, number> = {
  chat: 0.4,
  classification_extraction: 0.7,
  summarisation: 0.5,
  code_generation: 0.25,
  rag_qa: 0.4,
  agentic: 0.15,
};

/** Meterline committed-capacity discount, applied last, flat. */
export const COMMITTED_DISCOUNT = 0.2;
