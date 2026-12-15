import { describe, expect, it } from "vitest";
import { MemoryStore } from "@/lib/store";

describe("abuse protection primitives", () => {
  it("rate limit blocks after the limit within the window", async () => {
    const s = new MemoryStore();
    const results = [];
    for (let i = 0; i < 7; i++) results.push(await s.rateLimit("ip1", 3600, 5));
    expect(results).toEqual([true, true, true, true, true, false, false]);
    expect(await s.rateLimit("ip2", 3600, 5)).toBe(true); // other IPs unaffected
  });

  it("daily spend cap refuses once the cap would be exceeded and is refundable", async () => {
    const s = new MemoryStore();
    expect(await s.reserveSpend(2, 3)).toBe(true);
    expect(await s.reserveSpend(2, 3)).toBe(false);
    await s.adjustSpend(-1.5);
    expect(await s.reserveSpend(2, 3)).toBe(true);
  });
});
