import { describe, expect, it } from "vitest";
import { analyse, analyseLine, monthlyCost, type WorkloadLine } from "@/lib/engine";
import { MODEL_BY_ID, MODELS, meetsRequirement } from "@/lib/models";

const base: WorkloadLine = {
  id: "a",
  label: "Support bot",
  modelId: "gpt-6.3-astra",
  requestsPerMonth: 1_000_000,
  inputTokens: 2000,
  outputTokens: 400,
  task: "chat",
  quality: "good_enough",
  cachedPrefixShare: 0.5,
  batchableShare: 0.2,
};
const m = (id: string) => MODEL_BY_ID[id];

describe("monthlyCost", () => {
  it("matches hand-computed list price with no levers", () => {
    // 1M req * 2000 in * $8/M = $16,000 ; 1M * 400 out * $40/M = $16,000
    const c = monthlyCost(m("gpt-6.3-astra"), base, { cache: false, batch: false });
    expect(c.input).toBeCloseTo(16_000, 6);
    expect(c.output).toBeCloseTo(16_000, 6);
    expect(c.total).toBeCloseTo(32_000, 6);
  });

  it("caching charges writes at the write rate and reads at the read rate", () => {
    const line = { ...base, requestsPerMonth: 1_000_000, cachedPrefixShare: 0.5 };
    const plain = monthlyCost(m("claude-sonnet-5-5"), line, { cache: false, batch: false });
    const cached = monthlyCost(m("claude-sonnet-5-5"), line, { cache: true, batch: false });
    // prefix = 1000 tokens/req. windows = 43200/5 = 8640 writes.
    const writes = 8640;
    const reads = (1_000_000 - writes) * 0.9;
    const misses = 1_000_000 - writes - reads;
    const prefix = (1000 * (writes * 2.5 + reads * 0.1 + misses * 2)) / 1e6;
    const fresh = (1_000_000 * 1000 * 2) / 1e6;
    expect(cached.input).toBeCloseTo(fresh + prefix, 4);
    expect(cached.total).toBeLessThan(plain.total);
  });

  it("batch discounts only the batchable share, on providers that have a batch API", () => {
    const withBatch = monthlyCost(m("claude-sonnet-5-5"), base, { cache: false, batch: true });
    const without = monthlyCost(m("claude-sonnet-5-5"), base, { cache: false, batch: false });
    expect(withBatch.total).toBeCloseTo(without.total * (1 - 0.2 * 0.5), 6);
    const ds = monthlyCost(m("deepseek-v4-pro"), base, { cache: false, batch: true });
    expect(ds.total).toBeCloseTo(monthlyCost(m("deepseek-v4-pro"), base, { cache: false, batch: false }).total, 6);
  });

  it("does not apply caching when the write premium makes it a loss at tiny volume", () => {
    const tiny: WorkloadLine = { ...base, modelId: "claude-sonnet-5-5", requestsPerMonth: 1, cachedPrefixShare: 0.9, batchableShare: 0 };
    const r = analyseLine(tiny);
    expect(r.levers.caching).toBe(0);
    expect(r.lookedAtLevers.caching).toBe(false);
  });
});

describe("lever ordering: no double counting", () => {
  it("lever savings sum exactly to total savings and each stage is applied to the previous one", () => {
    const r = analyseLine(base);
    const sum = Object.values(r.levers).reduce((a, b) => a + b, 0);
    expect(sum).toBeCloseTo(r.currentCost - r.committedCost, 1);
  });

  it("caching is priced on the RECOMMENDED model, not the one being replaced", () => {
    const r = analyseLine(base);
    expect(r.recommendedModelId).not.toBe(base.modelId);
    // Naive (wrong) approach: cache savings measured on the expensive current model.
    const naiveCache =
      monthlyCost(m(base.modelId), base, { cache: false, batch: false }).total -
      monthlyCost(m(base.modelId), base, { cache: true, batch: false }).total;
    expect(r.levers.caching).toBeLessThan(naiveCache / 5);
    // And total self-serve savings are less than downgrade + naive cache + naive batch added independently.
    const naiveBatch = monthlyCost(m(base.modelId), base, { cache: false, batch: false }).total * 0.2 * 0.5;
    const downgrade = r.levers.downgrade;
    const selfServe = r.currentCost - r.optimisedCost;
    expect(selfServe).toBeLessThan(downgrade + naiveCache + naiveBatch);
  });

  it("optimised spend equals the independently recomputed cost of the final configuration", () => {
    const line: WorkloadLine = { ...base, quality: "frontier" }; // frontier => routing off, simple to recompute
    const r = analyseLine(line);
    const target = m(r.recommendedModelId);
    const expected = monthlyCost(target, line, { cache: r.lookedAtLevers.caching, batch: r.lookedAtLevers.batch }).total;
    expect(r.optimisedCost).toBeCloseTo(expected, 1);
    expect(r.routing).toBeNull();
  });
});

describe("model downgrade respects quality tiers", () => {
  it("never recommends a model below the stated requirement", () => {
    for (const task of ["chat", "classification_extraction", "summarisation", "code_generation", "rag_qa", "agentic"] as const) {
      for (const quality of ["frontier", "good_enough", "cheapest"] as const) {
        const r = analyseLine({ ...base, task, quality });
        expect(meetsRequirement(m(r.recommendedModelId), task, quality)).toBe(true);
        for (const o of r.topOptions) expect(meetsRequirement(m(o.modelId), task, quality)).toBe(true);
      }
    }
  });

  it("'must stay frontier' only offers frontier-tier models and disables routing", () => {
    const r = analyseLine({ ...base, quality: "frontier" });
    expect(r.topOptions.every((o) => o.tier === "frontier")).toBe(true);
    expect(r.routing).toBeNull();
  });

  it("flags a quality gap instead of inventing savings when the current model is below the bar", () => {
    const r = analyseLine({ ...base, modelId: "claude-haiku-5-5", quality: "frontier", task: "agentic" });
    expect(r.qualityGap).toBe(true);
    expect(r.recommendedModelId).toBe("claude-haiku-5-5");
    expect(r.levers.downgrade).toBe(0);
  });
});

describe("honest outputs", () => {
  it("reports an already-efficient setup as efficient with ~zero self-serve savings", () => {
    const r = analyse([
      { ...base, modelId: "claude-haiku-5-5", requestsPerMonth: 200_000, inputTokens: 300, outputTokens: 30, task: "classification_extraction", quality: "cheapest", cachedPrefixShare: 0, batchableShare: 0 },
    ]);
    expect(r.totals.currentMonthly).toBeLessThan(50);
    expect(r.verdict).toBe("efficient");
    expect(r.totals.selfServeSavingsMonthly).toBeLessThan(50);
  });

  it("flags big savings above $1,000/month and keeps committed discount separate", () => {
    const r = analyse([base]);
    expect(r.verdict).toBe("big_savings");
    expect(r.totals.levers.committed).toBeGreaterThan(0);
    expect(r.totals.totalSavingsMonthly).toBeGreaterThan(r.totals.selfServeSavingsMonthly);
    expect(r.totals.committedMonthly).toBeCloseTo(r.totals.optimisedMonthly * 0.8, 1);
  });

  it("already-batching users are not credited for batch again", () => {
    const r = analyseLine({ ...base, alreadyBatching: true, batchableShare: 0.5 });
    expect(r.levers.batch).toBe(0);
  });

  it("catalogue covers six providers with a flagship, mid and small each (DeepSeek excepted: two models)", () => {
    const by = new Map<string, Set<string>>();
    for (const x of MODELS) by.set(x.provider, (by.get(x.provider) ?? new Set()).add(x.size));
    expect(by.size).toBe(6);
    for (const [p, sizes] of by) if (p !== "deepseek") expect(sizes).toEqual(new Set(["flagship", "mid", "small"]));
  });
});
