import { analyse } from "@/lib/engine";
import { clientIpHash, json, newReportId, readJson } from "@/lib/http";
import { workloadSchema } from "@/lib/schema";
import { getStore } from "@/lib/store";

export async function POST(req: Request) {
  let parsed;
  try {
    parsed = workloadSchema.safeParse(await readJson(req, 12_000));
  } catch {
    return json({ error: "Malformed request" }, 400);
  }
  if (!parsed.success) return json({ error: "Invalid workload", issues: parsed.error.issues.slice(0, 5) }, 400);

  const store = getStore();
  const ip = clientIpHash(req);
  if (!(await store.rateLimit(`report:h:${ip}`, 3600, 30))) return json({ error: "Too many reports. Try again later." }, 429);

  const result = analyse(parsed.data.lines);
  const id = newReportId();
  await store.saveReport({ id, workload: parsed.data, result, createdAt: new Date().toISOString() });
  return json({ id });
}
