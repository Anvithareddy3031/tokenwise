import { beforeEach, describe, expect, it } from "vitest";
import { POST as createReport } from "@/app/api/reports/route";
import { POST as submitLead } from "@/app/api/lead/route";
import { POST as intake } from "@/app/api/intake/route";
import { MemoryStore, setStoreForTests } from "@/lib/store";

const line = {
  id: "a",
  label: "Bot",
  modelId: "gpt-6.3-astra",
  requestsPerMonth: 500000,
  inputTokens: 1500,
  outputTokens: 300,
  task: "chat",
  quality: "good_enough",
  cachedPrefixShare: 0.4,
  batchableShare: 0,
};
const post = (body: unknown, ip = "1.1.1.1") =>
  new Request("http://x/api", { method: "POST", headers: { "x-forwarded-for": ip }, body: JSON.stringify(body) });

let store: MemoryStore;
beforeEach(() => {
  store = new MemoryStore();
  setStoreForTests(store);
  delete process.env.ANTHROPIC_API_KEY;
});

describe("API routes", () => {
  it("POST /api/reports stores a report and returns a 10-char id; the stored copy has no email fields", async () => {
    const res = await createReport(post({ lines: [line] }));
    const { id } = await res.json();
    expect(id).toMatch(/^[a-z0-9]{10}$/);
    const saved = await store.getReport(id);
    expect(saved?.result.totals.currentMonthly).toBeGreaterThan(0);
    expect(JSON.stringify(saved)).not.toMatch(/email|company/i);
  });

  it("POST /api/reports rejects out-of-range input with 400", async () => {
    const res = await createReport(post({ lines: [{ ...line, inputTokens: 9_999_999 }] }));
    expect(res.status).toBe(400);
  });

  it("POST /api/lead stores a lead for an existing report, and silently drops honeypot submissions", async () => {
    const { id } = await (await createReport(post({ lines: [line] }))).json();
    const ok = await submitLead(post({ email: "a@b.co", reportId: id }));
    expect(ok.status).toBe(200);
    expect(store.leads).toHaveLength(1);
    const bot = await submitLead(post({ email: "bot@b.co", reportId: id, website: "x" }, "2.2.2.2"));
    expect(bot.status).toBe(400); // schema rejects a non-empty honeypot; nothing stored
    expect(store.leads).toHaveLength(1);
    const missing = await submitLead(post({ email: "c@b.co", reportId: "zzzzzzzzzz" }, "3.3.3.3"));
    expect(missing.status).toBe(404);
  });

  it("POST /api/lead rate-limits one IP after 5 attempts", async () => {
    const { id } = await (await createReport(post({ lines: [line] }))).json();
    const codes: number[] = [];
    for (let i = 0; i < 7; i++) codes.push((await submitLead(post({ email: `u${i}@b.co`, reportId: id }, "9.9.9.9"))).status);
    expect(codes.slice(0, 5).every((c) => c === 200)).toBe(true);
    expect(codes.slice(5)).toEqual([429, 429]);
  });

  it("POST /api/intake falls back (no crash, no spend) when AI is not configured", async () => {
    const res = await intake(post({ text: "a support chatbot with 1000 requests a day" }));
    const body = await res.json();
    expect(body).toMatchObject({ ok: false, fallback: true });
  });
});
