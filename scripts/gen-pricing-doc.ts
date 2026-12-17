/**
 * Regenerates PRICING_SOURCES.md from src/lib/models.ts, as one list per provider (the brief's format).
 * Run with: npm run docs:pricing   (Node 24 runs TypeScript directly)
 */
import { writeFileSync } from "node:fs";
import { MODELS, PRICES_CHECKED, PROVIDERS } from "../src/lib/models.ts";
import { PRICING_NOTES } from "./pricing-notes.ts";

{
  const sections = [...new Set(MODELS.map((m) => m.provider))].flatMap((provider) => [
    `## ${PROVIDERS[provider].name}`,
    "",
    ...MODELS.filter((m) => m.provider === provider).flatMap((m) => {
      const source = `${m.priceUrl} — checked ${PRICES_CHECKED}`;
      const assumed = provider === "mistral" ? " (read price assumed, see notes)" : "";
      const batch = m.batchDiscount ? `${m.batchDiscount * 100}% off input and output` : "no batch price found";
      return [
        `- ${m.name} (\`${m.id}\`): input $${m.inputPerM} / output $${m.outputPerM} per 1M tokens — ${source}`,
        `- Prompt caching, ${m.name}: write $${m.cacheWritePerM} / read $${m.cacheReadPerM} per 1M tokens${assumed}, TTL assumed ${m.cacheTtlMin} min — ${source}`,
        `- Batch, ${m.name}: ${batch} — ${source}`,
      ];
    }),
    "",
  ]);
  const md = [
    "# PRICING_SOURCES.md",
    "",
    "Every price in the cost engine (`src/lib/models.ts`), the official page it came from, and the date it was checked.",
    "All figures are USD per 1 million tokens, standard list price. A cache write price equal to the input price means there is no write premium.",
    "",
    "> Generated from `src/lib/models.ts` by `npm run docs:pricing`. A test fails if a model or price in code is missing here.",
    "",
    ...sections,
    PRICING_NOTES,
  ].join("\n");
  writeFileSync("PRICING_SOURCES.md", md);
}
