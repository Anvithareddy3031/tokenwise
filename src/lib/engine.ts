/**
 * Deterministic cost engine. No LLM, no randomness, no I/O.
 *
 * Lever order (each step is applied to the output of the previous one, so nothing is counted twice):
 *   0. Current spend             list price on the model the user runs today
 *   1. Model downgrade           cheapest model that still meets the quality requirement (all levers on)
 *   2. Prompt caching            applied to the *recommended* model, not the one being replaced
 *   3. Batch API                 applied to the recommended model, on the share that can wait 24h
 *   4. Routing                   easy share of requests goes to the provider's smallest model
 *   5. Committed capacity        flat 20% off whatever is left (Meterline, see COMMITTED_DISCOUNT)
 * Savings per lever = spend before the step - spend after it, so the bars always sum to the total.
 */
import {
  COMMITTED_DISCOUNT,
  MODELS,
  MODEL_BY_ID,
  ROUTING_EASY_SHARE,
  TIER_RANK,
  meetsRequirement,
  tierFor,
  type ModelInfo,
  type Quality,
  type Task,
  type Tier,
} from "./models";

export interface WorkloadLine {
  id: string;
  label: string;
  modelId: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  task: Task;
  quality: Quality;
  /** 0..1 share of input tokens that is an identical repeated prefix. */
  cachedPrefixShare: number;
  /** 0..1 share of requests that can wait up to 24h. */
  batchableShare: number;
  /** The user already uses prompt caching / the batch API on this line. */
  alreadyCaching?: boolean;
  alreadyBatching?: boolean;
}

export interface LeverFlags {
  cache: boolean;
  batch: boolean;
}

/** Cache hits cannot be perfect: implicit caches and evictions mean some prefix reads still miss. */
export const CACHE_MAX_HIT_RATE = 0.9;
const MINUTES_PER_MONTH = 30 * 24 * 60;
const M = 1_000_000;

export interface CostBreakdown {
  input: number;
  output: number;
  total: number;
}

/** Monthly cost of `line` on `model` with the given levers switched on. */
export function monthlyCost(model: ModelInfo, line: WorkloadLine, levers: LeverFlags): CostBreakdown {
  const req = line.requestsPerMonth;
  const inTok = line.inputTokens;
  const prefixTok = levers.cache ? inTok * line.cachedPrefixShare : 0;
  const freshTok = inTok - prefixTok;

  let prefixCost = 0;
  if (prefixTok > 0 && req > 0) {
    // One cache write per TTL window at most; the rest are reads, capped by a realistic hit rate.
    const windows = MINUTES_PER_MONTH / model.cacheTtlMin;
    const writes = Math.min(req, windows);
    const reads = (req - writes) * CACHE_MAX_HIT_RATE;
    const misses = req - writes - reads;
    prefixCost =
      (prefixTok * (writes * model.cacheWritePerM + reads * model.cacheReadPerM + misses * model.inputPerM)) / M;
  }
  const input = (req * freshTok * model.inputPerM) / M + prefixCost;
  const output = (req * line.outputTokens * model.outputPerM) / M;

  const batchFactor =
    levers.batch && model.batchDiscount > 0 ? 1 - line.batchableShare * model.batchDiscount : 1;
  return { input: input * batchFactor, output: output * batchFactor, total: (input + output) * batchFactor };
}

/** Best achievable cost for a model: each lever is used only if it actually lowers the bill. */
export function bestLeveredCost(model: ModelInfo, line: WorkloadLine): { cost: number; flags: LeverFlags } {
  let best = { cost: Infinity, flags: { cache: false, batch: false } as LeverFlags };
  for (const cache of [false, true]) {
    for (const batch of [false, true]) {
      const c = monthlyCost(model, line, { cache, batch }).total;
      if (c < best.cost - 1e-9) best = { cost: c, flags: { cache, batch } };
    }
  }
  return best;
}

export type LeverId = "downgrade" | "caching" | "batch" | "routing" | "committed";

export interface ModelOption {
  modelId: string;
  name: string;
  tier: Tier;
  inputPerM: number;
  outputPerM: number;
  /** Monthly cost with caching + batch where they help. */
  monthlyCost: number;
  savingsVsCurrent: number;
  tradeoff: string;
}

export interface LineResult {
  lineId: string;
  label: string;
  currentModelId: string;
  currentCost: number;
  recommendedModelId: string;
  /** Spend after downgrade, caching, batch, routing (self-serve levers). */
  optimisedCost: number;
  /** Spend after the committed-capacity discount as well. */
  committedCost: number;
  levers: Record<LeverId, number>;
  routing: null | { toModelId: string; share: number };
  qualityGap: boolean;
  topOptions: ModelOption[];
  reason: string;
  lookedAtLevers: { caching: boolean; batch: boolean };
}

export interface ReportResult {
  lines: LineResult[];
  totals: {
    currentMonthly: number;
    optimisedMonthly: number;
    committedMonthly: number;
    selfServeSavingsMonthly: number;
    totalSavingsMonthly: number;
    totalSavingsAnnual: number;
    selfServeSavingsAnnual: number;
    levers: Record<LeverId, number>;
  };
  verdict: "efficient" | "some_savings" | "big_savings";
  assumptions: string[];
}

export const THRESHOLD_BIG = 1000;
export const THRESHOLD_EFFICIENT = 50;

const LEVER_IDS: LeverId[] = ["downgrade", "caching", "batch", "routing", "committed"];
const zeroLevers = (): Record<LeverId, number> => ({ downgrade: 0, caching: 0, batch: 0, routing: 0, committed: 0 });
const round2 = (n: number) => Math.round(n * 100) / 100;

function eligibleModels(line: WorkloadLine): ModelInfo[] {
  return MODELS.filter((m) => meetsRequirement(m, line.task, line.quality));
}

function tradeoffText(opt: ModelInfo, line: WorkloadLine, cur: ModelInfo, cost: number, currentCost: number): string {
  const parts: string[] = [];
  const tier = tierFor(opt, line.task);
  if (opt.id === cur.id) parts.push("what you run today");
  else if (cost < currentCost) parts.push(`${Math.round((1 - cost / currentCost) * 100)}% cheaper`);
  else parts.push("costs more than today");
  if (TIER_RANK[tier] < TIER_RANK[tierFor(cur, line.task)]) parts.push("one tier below your current model: run an eval first");
  if (opt.provider !== cur.provider) parts.push(`switch provider to ${opt.provider}`);
  if (opt.batchDiscount === 0 && line.batchableShare > 0) parts.push("no batch discount");
  return parts.join("; ");
}

export function analyseLine(line: WorkloadLine): LineResult {
  const current = MODEL_BY_ID[line.modelId];
  if (!current) throw new Error(`Unknown model: ${line.modelId}`);

  const currentFlags: LeverFlags = { cache: !!line.alreadyCaching, batch: !!line.alreadyBatching };
  const s0 = monthlyCost(current, line, currentFlags).total;

  // ---- 1. Model choice. Rank by best fully levered cost so a model with great caching can win. ----
  const eligible = eligibleModels(line);
  const currentEligible = meetsRequirement(current, line.task, line.quality);
  const ranked = eligible
    .map((m) => ({ m, ...bestLeveredCost(m, line) }))
    .sort((x, y) => x.cost - y.cost || x.m.id.localeCompare(y.m.id));

  let target = current;
  if (currentEligible && ranked.length > 0) {
    const best = ranked[0];
    const curBest = bestLeveredCost(current, line).cost;
    // Only move if it is genuinely cheaper (>1%) and does not raise today's bill at today's levers.
    if (best.m.id !== current.id && best.cost < curBest * 0.99 && monthlyCost(best.m, line, currentFlags).total <= s0) {
      target = best.m;
    }
  } else if (!currentEligible && ranked.length > 0) {
    // Current model is below the stated quality bar: do not "save" by pretending otherwise.
    target = current;
  }
  const s1 = monthlyCost(target, line, currentFlags).total;

  // ---- 2. Caching on the recommended model ----
  let flags = { ...currentFlags };
  let s2 = s1;
  if (!currentFlags.cache && line.cachedPrefixShare > 0) {
    const withCache = monthlyCost(target, line, { ...flags, cache: true }).total;
    if (withCache < s1 - 1e-9) {
      flags = { ...flags, cache: true };
      s2 = withCache;
    }
  }
  // ---- 3. Batch on the recommended model ----
  let s3 = s2;
  if (!currentFlags.batch && line.batchableShare > 0 && target.batchDiscount > 0) {
    const withBatch = monthlyCost(target, line, { ...flags, batch: true }).total;
    if (withBatch < s2 - 1e-9) {
      flags = { ...flags, batch: true };
      s3 = withBatch;
    }
  }
  // ---- 4. Routing: easy share to the provider's cheapest other model ----
  let s4 = s3;
  let routing: LineResult["routing"] = null;
  const easy = line.quality === "frontier" ? 0 : ROUTING_EASY_SHARE[line.task];
  if (easy > 0) {
    const small = MODELS.filter((m) => m.provider === target.provider && m.id !== target.id)
      .map((m) => ({ m, cost: bestLeveredCost(m, line).cost }))
      .filter((x) => x.cost < bestLeveredCost(target, line).cost)
      .sort((x, y) => x.cost - y.cost)[0];
    if (small) {
      const easyLine = { ...line, requestsPerMonth: line.requestsPerMonth * easy };
      const hardLine = { ...line, requestsPerMonth: line.requestsPerMonth * (1 - easy) };
      const routed = monthlyCost(target, hardLine, flags).total + monthlyCost(small.m, easyLine, flags).total;
      if (routed < s3 - 1e-9) {
        s4 = routed;
        routing = { toModelId: small.m.id, share: easy };
      }
    }
  }
  // ---- 5. Committed capacity (flat discount on what's left) ----
  const s5 = s4 * (1 - COMMITTED_DISCOUNT);

  const levers = zeroLevers();
  levers.downgrade = s0 - s1;
  levers.caching = s1 - s2;
  levers.batch = s2 - s3;
  levers.routing = s3 - s4;
  levers.committed = s4 - s5;

  const topOptions: ModelOption[] = ranked.slice(0, 3).map((r) => ({
    modelId: r.m.id,
    name: r.m.name,
    tier: tierFor(r.m, line.task),
    inputPerM: r.m.inputPerM,
    outputPerM: r.m.outputPerM,
    monthlyCost: round2(r.cost),
    savingsVsCurrent: round2(s0 - r.cost),
    tradeoff: tradeoffText(r.m, line, current, r.cost, s0),
  }));

  return {
    lineId: line.id,
    label: line.label,
    currentModelId: current.id,
    currentCost: round2(s0),
    recommendedModelId: target.id,
    optimisedCost: round2(s4),
    committedCost: round2(s5),
    levers: Object.fromEntries(LEVER_IDS.map((k) => [k, round2(levers[k])])) as Record<LeverId, number>,
    routing,
    qualityGap: !currentEligible,
    topOptions,
    reason: buildReason(line, current, target, levers, routing),
    lookedAtLevers: { caching: flags.cache, batch: flags.batch },
  };
}

function usd(n: number): string {
  return `$${Math.round(n).toLocaleString("en-US")}`;
}

function buildReason(
  line: WorkloadLine,
  cur: ModelInfo,
  target: ModelInfo,
  lv: Record<LeverId, number>,
  routing: LineResult["routing"],
): string {
  const selfServe = lv.downgrade + lv.caching + lv.batch + lv.routing;
  if (!meetsRequirement(cur, line.task, line.quality)) {
    return `${cur.name} is below the quality tier you asked for on this task, so we did not count a model switch as savings; only caching and batch are applied.`;
  }
  if (selfServe < 1) return `${cur.name} is already about the cheapest model that meets your quality bar, and no cache or batch lever helps here.`;
  const bits: string[] = [];
  if (target.id !== cur.id) bits.push(`move to ${target.name} (saves ${usd(lv.downgrade)})`);
  if (lv.caching >= 1) bits.push(`cache the repeated prefix (${usd(lv.caching)})`);
  if (lv.batch >= 1) bits.push(`batch the share that can wait (${usd(lv.batch)})`);
  if (routing && lv.routing >= 1) bits.push(`route ${Math.round(routing.share * 100)}% of easy requests to ${MODEL_BY_ID[routing.toModelId].name} (${usd(lv.routing)})`);
  return bits.length ? `${bits[0][0].toUpperCase()}${bits[0].slice(1)}${bits.slice(1).map((b) => `, ${b}`).join("")}.` : "No change recommended.";
}

export function analyse(lines: WorkloadLine[]): ReportResult {
  const results = lines.map(analyseLine);
  const levers = zeroLevers();
  let cur = 0;
  let opt = 0;
  let com = 0;
  for (const r of results) {
    cur += r.currentCost;
    opt += r.optimisedCost;
    com += r.committedCost;
    for (const k of LEVER_IDS) levers[k] += r.levers[k];
  }
  const selfServe = cur - opt;
  const total = cur - com;
  const verdict: ReportResult["verdict"] =
    total >= THRESHOLD_BIG ? "big_savings" : selfServe < THRESHOLD_EFFICIENT ? "efficient" : "some_savings";
  return {
    lines: results,
    totals: {
      currentMonthly: round2(cur),
      optimisedMonthly: round2(opt),
      committedMonthly: round2(com),
      selfServeSavingsMonthly: round2(selfServe),
      selfServeSavingsAnnual: round2(selfServe * 12),
      totalSavingsMonthly: round2(total),
      totalSavingsAnnual: round2(total * 12),
      levers: Object.fromEntries(LEVER_IDS.map((k) => [k, round2(levers[k])])) as Record<LeverId, number>,
    },
    verdict,
    assumptions: ASSUMPTIONS,
  };
}

export const ASSUMPTIONS: string[] = [
  "Current spend is list price with no discounts. If you already use caching or the batch API, tick the boxes on that line.",
  `Caching: one cache write per TTL window, remaining prefix reads hit ${CACHE_MAX_HIT_RATE * 100}% of the time. A cache is only applied if it lowers the bill.`,
  "Batch: discount applies only to the share of requests marked as able to wait 24 hours, and only on providers with a batch API on their pricing page.",
  "Routing: a fixed share of requests per task is assumed easy enough for the provider's smallest cheaper model (chat 40%, extraction 70%, summarisation 50%, code 25%, RAG 40%, agentic 15%). Not applied to 'must stay frontier' lines.",
  `Committed capacity: a flat ${COMMITTED_DISCOUNT * 100}% off the remaining list spend, applied last and shown separately from self-serve savings.`,
  "Quality tiers are a screening heuristic from provider positioning (see MODEL_TIERS.md). Run an eval on your own data before switching.",
  "Tokenizers differ between providers; token counts are taken as given and not re-estimated per model.",
];
