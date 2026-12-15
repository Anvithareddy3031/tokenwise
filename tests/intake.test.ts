import { afterEach, describe, expect, it, vi } from "vitest";
import { IntakeError, runIntake, validateIntake, worstCaseCostUsd } from "@/lib/intake";
import { intakeToFormLines, leadSchema, workloadSchema } from "@/lib/schema";

const goodLine = {
  label: "Support bot",
  modelId: "gpt-6.2-sol",
  requestsPerMonth: 30000,
  inputTokens: 1200,
  outputTokens: null,
  task: "chat",
  quality: null,
  cachedPrefixShare: 0.4,
  batchableShare: null,
  inferred: ["requestsPerMonth", "cachedPrefixShare"],
};

describe("validating LLM output", () => {
  it("accepts well-formed output and turns nulls into flagged defaults", () => {
    const parsed = validateIntake({ lines: [goodLine] });
    const [line] = intakeToFormLines(parsed);
    expect(line.requestsPerMonth).toBe(30000);
    expect(line.inferred).toEqual(expect.arrayContaining(["requestsPerMonth", "cachedPrefixShare", "outputTokens", "quality", "batchableShare"]));
    expect(line.inferred).not.toContain("modelId");
    // The result must be usable by the calculator.
    expect(workloadSchema.safeParse({ lines: [{ ...line, id: "x" }] }).success).toBe(true);
  });

  it("rejects hallucinated model ids, out-of-range numbers and wrong types", () => {
    expect(() => validateIntake({ lines: [{ ...goodLine, modelId: "gpt-9-ultra" }] })).toThrow(IntakeError);
    expect(() => validateIntake({ lines: [{ ...goodLine, cachedPrefixShare: 1.7 }] })).toThrow(IntakeError);
    expect(() => validateIntake({ lines: [{ ...goodLine, requestsPerMonth: "lots" }] })).toThrow(IntakeError);
    expect(() => validateIntake({ lines: [{ ...goodLine, inputTokens: 5_000_000 }] })).toThrow(IntakeError);
    expect(() => validateIntake({ lines: [] })).toThrow(IntakeError);
    expect(() => validateIntake("not json")).toThrow(IntakeError);
  });
});

describe("intake call failure handling", () => {
  afterEach(() => {
    delete process.env.ANTHROPIC_API_KEY;
    vi.restoreAllMocks();
  });

  it("throws 'disabled' with no API key so the UI falls back to the manual form", async () => {
    await expect(runIntake("a chatbot with 1000 requests a day")).rejects.toMatchObject({ code: "disabled" });
  });

  it("throws 'invalid' when the model returns data that fails the schema", async () => {
    process.env.ANTHROPIC_API_KEY = "test";
    const bad = { content: [{ type: "tool_use", name: "submit_workload", input: { lines: [{ ...goodLine, task: "poetry" }] } }], usage: {} };
    const f = vi.fn(async () => new Response(JSON.stringify(bad), { status: 200 }));
    await expect(runIntake("a chatbot with 1000 requests a day", f as unknown as typeof fetch)).rejects.toMatchObject({ code: "invalid" });
  });

  it("throws 'no_tool_call' on prose answers and 'http' on provider errors", async () => {
    process.env.ANTHROPIC_API_KEY = "test";
    const prose = vi.fn(async () => new Response(JSON.stringify({ content: [{ type: "text", text: "Sure!" }] }), { status: 200 }));
    await expect(runIntake("x".repeat(20), prose as unknown as typeof fetch)).rejects.toMatchObject({ code: "no_tool_call" });
    const err = vi.fn(async () => new Response("nope", { status: 500 }));
    await expect(runIntake("x".repeat(20), err as unknown as typeof fetch)).rejects.toMatchObject({ code: "http" });
  });

  it("returns validated data and a real cost on success", async () => {
    process.env.ANTHROPIC_API_KEY = "test";
    const ok = { content: [{ type: "tool_use", name: "submit_workload", input: { lines: [goodLine] } }], usage: { input_tokens: 1500, output_tokens: 300 } };
    const f = vi.fn(async () => new Response(JSON.stringify(ok), { status: 200 }));
    const r = await runIntake("a chatbot with 1000 requests a day", f as unknown as typeof fetch);
    expect(r.result.lines).toHaveLength(1);
    expect(r.costUsd).toBeCloseTo((1500 * 0.1 + 300 * 0.5) / 1e6, 10);
    expect(worstCaseCostUsd(1500)).toBeLessThan(0.005); // a single call can never cost more than half a cent
  });
});

describe("lead form validation", () => {
  it("normalises email and rejects bad ones; honeypot must be empty", () => {
    expect(leadSchema.parse({ email: " Ada@Example.COM ", reportId: "abcde12345" }).email).toBe("ada@example.com");
    expect(leadSchema.safeParse({ email: "nope", reportId: "abcde12345" }).success).toBe(false);
    expect(leadSchema.safeParse({ email: "a@b.co", reportId: "abcde12345", website: "http://spam" }).success).toBe(false);
  });
});
