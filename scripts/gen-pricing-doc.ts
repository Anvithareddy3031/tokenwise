/**
 * Regenerates the price table in PRICING_SOURCES.md from src/lib/models.ts.
 * Run with: npm run docs:pricing   (Node 24 runs TypeScript directly)
 */
import { writeFileSync } from "node:fs";
import { MODELS, PRICES_CHECKED, PROVIDERS } from "../src/lib/models.ts";
import { PRICING_NOTES } from "./pricing-notes.ts";

{
  const rows = MODELS.map((m) => {
    const cacheWrite = m.cacheWritePerM === m.inputPerM ? "= input (no premium)" : `$${m.cacheWritePerM}`;
    const batch = m.batchDiscount ? `${m.batchDiscount * 100}%` : "none found";
    return `| ${PROVIDERS[m.provider].name} | \`${m.id}\` | ${m.name} | $${m.inputPerM} | $${m.outputPerM} | $${m.cacheReadPerM} | ${cacheWrite} | ${m.cacheTtlMin} min | ${batch} | ${m.priceUrl} | ${PRICES_CHECKED} |`;
  });
  const md = [
    "# PRICING_SOURCES.md",
    "",
    "Every price in the cost engine (`src/lib/models.ts`), the official page it came from, and the date it was checked.",
    `All figures are USD per 1 million tokens, standard (non-batch, non-priority) list price. Checked **${PRICES_CHECKED}**.`,
    "",
    "> Generated from `src/lib/models.ts` by `npm run docs:pricing`. A test fails if a model exists in code but is missing here.",
    "",
    "| Provider | Model id | Model | Input | Output | Cache read | Cache write | Cache TTL assumed | Batch discount | Source | Checked |",
    "|---|---|---|---|---|---|---|---|---|---|---|",
    ...rows,
    "",
    PRICING_NOTES,
  ].join("\n");
  writeFileSync("PRICING_SOURCES.md", md);
}
