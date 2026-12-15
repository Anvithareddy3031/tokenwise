/**
 * Plain-English intake: the ONLY place an LLM is used. Everything it returns is validated with zod
 * before it can reach the form; any failure throws IntakeError and the UI falls back to the manual form.
 */
import { INTAKE_SYSTEM_PROMPT, INTAKE_TOOL } from "./prompts";
import { intakeSchema, type IntakeResult } from "./schema";

export class IntakeError extends Error {
  constructor(
    message: string,
    public code: "disabled" | "http" | "timeout" | "no_tool_call" | "invalid" | "cap",
  ) {
    super(message);
  }
}

export const INTAKE_TIMEOUT_MS = 12_000;
export const INTAKE_MAX_OUTPUT_TOKENS = 1200;
/** Haiku-class list price used to bound spend (USD per token). Update with PRICING_SOURCES.md. */
const IN_PER_TOKEN = 0.1 / 1e6;
const OUT_PER_TOKEN = 0.5 / 1e6;

/** Worst-case cost of one call: reserved against the daily cap BEFORE calling the API. */
export function worstCaseCostUsd(userChars: number): number {
  const promptTokens = Math.ceil((INTAKE_SYSTEM_PROMPT.length + JSON.stringify(INTAKE_TOOL).length + userChars) / 3);
  return promptTokens * IN_PER_TOKEN + INTAKE_MAX_OUTPUT_TOKENS * OUT_PER_TOKEN;
}

export function actualCostUsd(inputTokens: number, outputTokens: number): number {
  return inputTokens * IN_PER_TOKEN + outputTokens * OUT_PER_TOKEN;
}

export function validateIntake(raw: unknown): IntakeResult {
  const parsed = intakeSchema.safeParse(raw);
  if (!parsed.success) throw new IntakeError(`Model output failed schema: ${parsed.error.issues[0]?.message}`, "invalid");
  return parsed.data;
}

export interface IntakeCall {
  result: IntakeResult;
  costUsd: number;
}

export async function runIntake(text: string, fetchImpl: typeof fetch = fetch): Promise<IntakeCall> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new IntakeError("AI intake is not configured", "disabled");
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), INTAKE_TIMEOUT_MS);
  try {
    const res = await fetchImpl("https://api.anthropic.com/v1/messages", {
      method: "POST",
      signal: ctrl.signal,
      headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
      body: JSON.stringify({
        model: process.env.INTAKE_MODEL || "claude-haiku-5-5",
        max_tokens: INTAKE_MAX_OUTPUT_TOKENS,
        temperature: 0,
        system: INTAKE_SYSTEM_PROMPT,
        tools: [INTAKE_TOOL],
        tool_choice: { type: "tool", name: INTAKE_TOOL.name },
        messages: [{ role: "user", content: `<workload_description>\n${text}\n</workload_description>` }],
      }),
    });
    if (!res.ok) throw new IntakeError(`LLM provider returned ${res.status}`, "http");
    const body = (await res.json()) as {
      content?: { type: string; name?: string; input?: unknown }[];
      usage?: { input_tokens?: number; output_tokens?: number };
    };
    const tool = body.content?.find((c) => c.type === "tool_use" && c.name === INTAKE_TOOL.name);
    if (!tool) throw new IntakeError("Model did not return a tool call", "no_tool_call");
    const result = validateIntake(tool.input);
    const cost = actualCostUsd(body.usage?.input_tokens ?? 0, body.usage?.output_tokens ?? 0);
    return { result, costUsd: cost };
  } catch (e) {
    if (e instanceof IntakeError) throw e;
    if (e instanceof Error && e.name === "AbortError") throw new IntakeError("LLM call timed out", "timeout");
    throw new IntakeError(e instanceof Error ? e.message : "LLM call failed", "http");
  } finally {
    clearTimeout(timer);
  }
}
