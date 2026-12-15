import { IntakeError, runIntake, worstCaseCostUsd } from "@/lib/intake";
import { clientIpHash, json, readJson } from "@/lib/http";
import { intakeRequestSchema, intakeToFormLines } from "@/lib/schema";
import { getStore } from "@/lib/store";

export const maxDuration = 20;

const DAILY_CAP = () => Number(process.env.LLM_DAILY_CAP_USD ?? 3);
// Hard ceiling regardless of env: the brief caps visitor-driven spend at $5/day.
const ABSOLUTE_CAP_USD = 4.5;

export async function POST(req: Request) {
  const fallback = (reason: string, status = 200) => json({ ok: false, fallback: true, reason }, status);
  if (!process.env.ANTHROPIC_API_KEY) return fallback("AI intake is turned off. Use the manual form below.");

  let body;
  try {
    body = intakeRequestSchema.safeParse(await readJson(req, 4000));
  } catch {
    return fallback("That request was too large or malformed.", 400);
  }
  if (!body.success) return fallback("Describe your workload in 10 to 1500 characters.", 400);

  const store = getStore();
  const ip = clientIpHash(req);
  // Per-IP limits: 5 per hour, 15 per day.
  if (!(await store.rateLimit(`intake:h:${ip}`, 3600, 5)) || !(await store.rateLimit(`intake:d:${ip}`, 86400, 15))) {
    return fallback("You've used the AI helper a lot. Try again later or use the manual form.", 429);
  }

  const cap = Math.min(DAILY_CAP(), ABSOLUTE_CAP_USD);
  const reserved = worstCaseCostUsd(body.data.text.length);
  if (!(await store.reserveSpend(reserved, cap))) {
    return fallback("The AI helper has hit today's budget. The manual form works fine; the helper resets at 00:00 UTC.");
  }

  try {
    const { result, costUsd } = await runIntake(body.data.text);
    await store.adjustSpend(costUsd - reserved); // settle to actual
    return json({ ok: true, lines: intakeToFormLines(result), note: result.note ?? null });
  } catch (e) {
    const err = e instanceof IntakeError ? e : new IntakeError("unknown", "http");
    // Timeouts/invalid output may still have been billed, so the reservation stays; a clean provider
    // rejection (no completion) is refunded.
    if (err.code === "http") await store.adjustSpend(-reserved).catch(() => {});
    return fallback("The AI helper couldn't read that reliably, so we've left the manual form for you to fill in.");
  }
}
