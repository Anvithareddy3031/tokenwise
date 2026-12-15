import { z } from "zod";
import { MODELS } from "./models";

const modelIds = MODELS.map((m) => m.id) as [string, ...string[]];
export const TASKS = ["chat", "classification_extraction", "summarisation", "code_generation", "rag_qa", "agentic"] as const;
export const QUALITIES = ["frontier", "good_enough", "cheapest"] as const;

export const MAX_INPUT_TOKENS = 100_000;
export const MAX_OUTPUT_TOKENS = 32_000;
export const MAX_REQUESTS = 5_000_000_000;
export const MAX_LINES = 8;

export const lineSchema = z.object({
  id: z.string().min(1).max(40),
  label: z.string().trim().min(1).max(60),
  modelId: z.enum(modelIds),
  requestsPerMonth: z.number().int().min(1).max(MAX_REQUESTS),
  inputTokens: z.number().int().min(1).max(MAX_INPUT_TOKENS),
  outputTokens: z.number().int().min(0).max(MAX_OUTPUT_TOKENS),
  task: z.enum(TASKS),
  quality: z.enum(QUALITIES),
  cachedPrefixShare: z.number().min(0).max(1),
  batchableShare: z.number().min(0).max(1),
  alreadyCaching: z.boolean().optional(),
  alreadyBatching: z.boolean().optional(),
});

export const workloadSchema = z.object({ lines: z.array(lineSchema).min(1).max(MAX_LINES) });
export type Workload = z.infer<typeof workloadSchema>;

/** Fields the intake model may fill. Anything it cannot determine is null, never invented. */
export const INTAKE_FIELDS = [
  "modelId",
  "requestsPerMonth",
  "inputTokens",
  "outputTokens",
  "task",
  "quality",
  "cachedPrefixShare",
  "batchableShare",
] as const;
export type IntakeField = (typeof INTAKE_FIELDS)[number];

const nullable = <T extends z.ZodTypeAny>(s: T) => s.nullable();

export const intakeLineSchema = z.object({
  label: z.string().trim().min(1).max(60),
  modelId: nullable(z.enum(modelIds)),
  requestsPerMonth: nullable(z.number().int().min(1).max(MAX_REQUESTS)),
  inputTokens: nullable(z.number().int().min(1).max(MAX_INPUT_TOKENS)),
  outputTokens: nullable(z.number().int().min(0).max(MAX_OUTPUT_TOKENS)),
  task: nullable(z.enum(TASKS)),
  quality: nullable(z.enum(QUALITIES)),
  cachedPrefixShare: nullable(z.number().min(0).max(1)),
  batchableShare: nullable(z.number().min(0).max(1)),
  /** Fields the model estimated from context rather than read from the text. */
  inferred: z.array(z.enum(INTAKE_FIELDS)).max(INTAKE_FIELDS.length),
});

export const intakeSchema = z.object({
  lines: z.array(intakeLineSchema).min(1).max(6),
  note: z.string().max(300).optional(),
});
export type IntakeResult = z.infer<typeof intakeSchema>;

export const leadSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(200),
  company: z.string().trim().max(120).optional(),
  role: z.string().trim().max(120).optional(),
  spendBand: z.enum(["<1k", "1k-10k", "10k-50k", "50k+"]).optional(),
  reportId: z.string().regex(/^[a-z0-9]{10}$/),
  kind: z.enum(["report", "price_alerts"]).default("report"),
  wantsCall: z.boolean().optional(),
  /** Honeypot: real users never fill this in. */
  website: z.string().max(0).optional(),
});

export const MAX_INTAKE_CHARS = 1500;
export const intakeRequestSchema = z.object({ text: z.string().trim().min(10).max(MAX_INTAKE_CHARS) });

export interface FormLine {
  id: string;
  label: string;
  modelId: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  task: (typeof TASKS)[number];
  quality: (typeof QUALITIES)[number];
  cachedPrefixShare: number;
  batchableShare: number;
  alreadyCaching: boolean;
  alreadyBatching: boolean;
  /** Fields that came from the AI intake and are estimates. */
  inferred: IntakeField[];
}

export function newLine(partial: Partial<FormLine> = {}): FormLine {
  return {
    id: Math.random().toString(36).slice(2, 10),
    label: "My LLM workload",
    modelId: "gpt-6.2-sol",
    requestsPerMonth: 100_000,
    inputTokens: 1500,
    outputTokens: 300,
    task: "chat",
    quality: "good_enough",
    cachedPrefixShare: 0.3,
    batchableShare: 0,
    alreadyCaching: false,
    alreadyBatching: false,
    inferred: [],
    ...partial,
  };
}

/** Turn validated intake output into editable form lines; every null becomes a flagged default. */
export function intakeToFormLines(result: IntakeResult): FormLine[] {
  return result.lines.map((l) => {
    const base = newLine({ label: l.label });
    const inferred = new Set<IntakeField>(l.inferred);
    const take = <K extends IntakeField>(k: K, fallback: FormLine[K]): FormLine[K] => {
      const v = l[k];
      if (v === null || v === undefined) {
        inferred.add(k);
        return fallback;
      }
      return v as FormLine[K];
    };
    return {
      ...base,
      modelId: take("modelId", base.modelId),
      requestsPerMonth: take("requestsPerMonth", base.requestsPerMonth),
      inputTokens: take("inputTokens", base.inputTokens),
      outputTokens: take("outputTokens", base.outputTokens),
      task: take("task", base.task),
      quality: take("quality", base.quality),
      cachedPrefixShare: take("cachedPrefixShare", base.cachedPrefixShare),
      batchableShare: take("batchableShare", base.batchableShare),
      inferred: [...inferred],
    };
  });
}
