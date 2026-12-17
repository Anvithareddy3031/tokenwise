import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MODELS } from "@/lib/models";

const read = (f: string) => readFileSync(f, "utf8");

describe("docs stay in sync with the catalogue", () => {
  it("PRICING_SOURCES.md lists every model id, its price and its source URL", () => {
    const doc = read("PRICING_SOURCES.md");
    for (const m of MODELS) {
      expect(doc, m.id).toContain("`" + m.id + "`");
      expect(doc, m.id).toContain(m.priceUrl);
      expect(doc, m.id).toContain(`(\`${m.id}\`): input $${m.inputPerM} / output $${m.outputPerM} per 1M tokens`);
      expect(doc, m.id).toContain(`${m.name}: write $${m.cacheWritePerM} / read $${m.cacheReadPerM} per 1M tokens`);
    }
  });

  it("MODEL_TIERS.md has a placement row for every model", () => {
    const doc = read("MODEL_TIERS.md");
    for (const m of MODELS) {
      const short = m.name.replace(" (open weights)", "").replace(" (3B)", "");
      expect(doc, m.name).toContain(short.split(" ").slice(0, 2).join(" "));
    }
  });
});
