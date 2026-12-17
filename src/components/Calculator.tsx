"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { MODELS, PROVIDERS, QUALITY_LABELS, TASK_LABELS, type ProviderId } from "@/lib/models";
import {
  MAX_INPUT_TOKENS,
  MAX_INTAKE_CHARS,
  MAX_LINES,
  MAX_OUTPUT_TOKENS,
  QUALITIES,
  TASKS,
  newLine,
  type FormLine,
  type IntakeField,
} from "@/lib/schema";

const STORAGE_KEY = "tokenwise:form:v1";
const EXAMPLE =
  "We run a support chatbot on GPT-6.3 Astra: about 400 conversations a day, each around 6 messages, with a long ~3,000 token system prompt. We also summarise ~20,000 call transcripts overnight, around 4,000 tokens each, on the same model. Quality only matters for the chatbot.";

type Notice = { tone: "info" | "warn"; text: string } | null;

function Est({ line, field }: { line: FormLine; field: IntakeField }) {
  if (!line.inferred.includes(field)) return null;
  return (
    <span className="ml-1 rounded bg-warn-soft px-1.5 py-0.5 text-[11px] font-semibold text-warn" title="Estimated by AI or defaulted. Please check.">
      estimated
    </span>
  );
}

const input =
  "w-full rounded-lg border border-line bg-white px-3 py-2 text-[15px] text-ink shadow-sm focus:border-brand";

/**
 * The workload form is below the fold on phones. Rendering it only once it is about to be seen (or on
 * first keyboard/pointer use) keeps it out of the initial hydration and layout work.
 */
function useDeferredMount() {
  const [show, setShow] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (show) return;
    const mount = () => setShow(true);
    const events = ["keydown", "pointerdown", "wheel", "touchstart", "scroll"] as const;
    events.forEach((e) => window.addEventListener(e, mount, { once: true, passive: true }));
    const io = new IntersectionObserver((entries) => entries.some((x) => x.isIntersecting) && mount());
    if (ref.current) io.observe(ref.current);
    return () => {
      io.disconnect();
      events.forEach((e) => window.removeEventListener(e, mount));
    };
  }, [show]);
  return { show, ref, mount: () => setShow(true) };
}

export default function Calculator() {
  const router = useRouter();
  const [lines, setLines] = useState<FormLine[]>([newLine({ id: "line-0" })]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState<"ai" | "calc" | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [error, setError] = useState<string | null>(null);
  const loaded = useRef(false);
  const { show: showForm, mount: mountForm, ref: formSlot } = useDeferredMount();
  const reviewRef = useRef<HTMLHeadingElement>(null);

  // Restore on mount; persist on change (state survives reloads).
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as { lines?: FormLine[]; text?: string };
        // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration from localStorage
        if (saved.lines?.length) setLines(saved.lines);
        if (typeof saved.text === "string") setText(saved.text);
      }
    } catch {
      /* ignore corrupt storage */
    }
    loaded.current = true;
  }, []);
  useEffect(() => {
    if (!loaded.current) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ lines, text }));
    } catch {
      /* storage may be unavailable */
    }
  }, [lines, text]);

  const update = (id: string, patch: Partial<FormLine>) =>
    setLines((ls) =>
      ls.map((l) => {
        if (l.id !== id) return l;
        // Editing a field means the user has reviewed it: drop its "estimated" flag.
        const touched = Object.keys(patch) as IntakeField[];
        return { ...l, ...patch, inferred: l.inferred.filter((f) => !touched.includes(f)) };
      }),
    );

  async function runAi() {
    setError(null);
    setNotice(null);
    setBusy("ai");
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      if (data.ok && Array.isArray(data.lines)) {
        setLines(data.lines);
        mountForm();
        setNotice({
          tone: "info",
          text: "We filled in the form from your description. Fields marked “estimated” are guesses: check them before you calculate.",
        });
        setTimeout(() => reviewRef.current?.focus(), 50);
      } else {
        setNotice({ tone: "warn", text: data.reason ?? "The AI helper isn't available right now. Please use the form below." });
      }
    } catch {
      setNotice({ tone: "warn", text: "Couldn't reach the AI helper. Please use the form below; it works without it." });
    } finally {
      setBusy(null);
    }
  }

  async function calculate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy("calc");
    try {
      const payload = {
        lines: lines.map((l) => ({
          id: l.id,
          label: l.label || "Workload",
          modelId: l.modelId,
          requestsPerMonth: Math.round(l.requestsPerMonth),
          inputTokens: Math.round(l.inputTokens),
          outputTokens: Math.round(l.outputTokens),
          task: l.task,
          quality: l.quality,
          cachedPrefixShare: l.cachedPrefixShare,
          batchableShare: l.batchableShare,
          alreadyCaching: l.alreadyCaching,
          alreadyBatching: l.alreadyBatching,
        })),
      };
      const res = await fetch("/api/reports", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const data = await res.json();
      if (!res.ok) throw new Error(res.status === 429 ? "You've generated a lot of reports. Please try again in a bit." : "Some values look out of range. Check the highlighted limits and try again.");
      router.push(`/r/${data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setBusy(null);
    }
  }

  const providerOrder = Object.keys(PROVIDERS) as ProviderId[];

  return (
    <div className="space-y-8">
      <section aria-labelledby="ai-h" className="rounded-2xl border border-line bg-card p-5 shadow-sm sm:p-6">
        <h2 id="ai-h" className="text-xl font-bold tracking-tight">Describe your workload in your own words</h2>
        <p className="mt-1 text-[15px] text-muted">
          Optional. We turn it into the form below, mark anything we guessed, and you check it before any number is calculated.
        </p>
        <label htmlFor="desc" className="mt-4 block text-sm font-semibold">Your description</label>
        <textarea
          id="desc"
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, MAX_INTAKE_CHARS))}
          rows={5}
          maxLength={MAX_INTAKE_CHARS}
          className={`${input} mt-1`}
          placeholder={EXAMPLE}
          aria-describedby="desc-help"
        />
        <div id="desc-help" className="mt-1 flex items-center justify-between text-xs text-muted">
          <span>Don&apos;t paste secrets or customer data: only describe volumes and models.</span>
          <span className="num">{text.length}/{MAX_INTAKE_CHARS}</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={runAi}
            disabled={busy !== null || text.trim().length < 10}
            className="rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
          >
            {busy === "ai" ? "Reading your description…" : "Fill in the form for me"}
          </button>
          <button type="button" onClick={() => setText(EXAMPLE)} className="rounded-lg border border-line px-4 py-2.5 text-sm font-semibold">
            Use an example
          </button>
        </div>
        <div aria-live="polite" className="mt-3">
          {notice && (
            <p className={`rounded-lg px-3 py-2 text-sm ${notice.tone === "warn" ? "bg-warn-soft text-warn" : "bg-brand-soft text-brand-2"}`}>{notice.text}</p>
          )}
        </div>
      </section>

      {!showForm && <div ref={formSlot} className="min-h-[60rem]" aria-busy="true" />}
      {showForm && (
      <form onSubmit={calculate} aria-labelledby="form-h" className="defer-render space-y-5">
        <h2 id="form-h" ref={reviewRef} tabIndex={-1} className="text-xl font-bold tracking-tight">
          Your workload
        </h2>
        {lines.map((l, i) => (
          <fieldset key={l.id} className="rounded-2xl border border-line bg-card p-5 shadow-sm sm:p-6">
            <legend className="px-2 text-sm font-bold text-ink-2">Line {i + 1}</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor={`label-${l.id}`} className="text-sm font-semibold">Name</label>
                <input id={`label-${l.id}`} className={input} value={l.label} maxLength={60} onChange={(e) => setLines((ls) => ls.map((x) => (x.id === l.id ? { ...x, label: e.target.value } : x)))} />
              </div>
              <div>
                <label htmlFor={`model-${l.id}`} className="text-sm font-semibold">Model you use today<Est line={l} field="modelId" /></label>
                <select id={`model-${l.id}`} className={input} value={l.modelId} onChange={(e) => update(l.id, { modelId: e.target.value })}>
                  {providerOrder.map((p) => (
                    <optgroup key={p} label={PROVIDERS[p].name}>
                      {MODELS.filter((m) => m.provider === p).map((m) => (
                        <option key={m.id} value={m.id}>{m.name}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor={`req-${l.id}`} className="text-sm font-semibold">Requests per month<Est line={l} field="requestsPerMonth" /></label>
                <input id={`req-${l.id}`} type="number" inputMode="numeric" min={1} max={5_000_000_000} className={`${input} num`} value={l.requestsPerMonth} onChange={(e) => update(l.id, { requestsPerMonth: Number(e.target.value) })} />
              </div>
              <div>
                <label htmlFor={`task-${l.id}`} className="text-sm font-semibold">Task type<Est line={l} field="task" /></label>
                <select id={`task-${l.id}`} className={input} value={l.task} onChange={(e) => update(l.id, { task: e.target.value as FormLine["task"] })}>
                  {TASKS.map((t) => <option key={t} value={t}>{TASK_LABELS[t]}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor={`in-${l.id}`} className="text-sm font-semibold">Avg input tokens / request<Est line={l} field="inputTokens" /></label>
                <input id={`in-${l.id}`} type="number" inputMode="numeric" min={1} max={MAX_INPUT_TOKENS} className={`${input} num`} value={l.inputTokens} onChange={(e) => update(l.id, { inputTokens: Number(e.target.value) })} aria-describedby={`in-help-${l.id}`} />
                <p id={`in-help-${l.id}`} className="mt-1 text-xs text-muted">1 page of text ≈ 600 tokens. Max {MAX_INPUT_TOKENS.toLocaleString()}.</p>
              </div>
              <div>
                <label htmlFor={`out-${l.id}`} className="text-sm font-semibold">Avg output tokens / request<Est line={l} field="outputTokens" /></label>
                <input id={`out-${l.id}`} type="number" inputMode="numeric" min={0} max={MAX_OUTPUT_TOKENS} className={`${input} num`} value={l.outputTokens} onChange={(e) => update(l.id, { outputTokens: Number(e.target.value) })} />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor={`q-${l.id}`} className="text-sm font-semibold">How good does it need to be?<Est line={l} field="quality" /></label>
                <select id={`q-${l.id}`} className={input} value={l.quality} onChange={(e) => update(l.id, { quality: e.target.value as FormLine["quality"] })}>
                  {QUALITIES.map((q) => <option key={q} value={q}>{QUALITY_LABELS[q]}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor={`pre-${l.id}`} className="text-sm font-semibold">
                  Input that is a repeated prefix: <span className="num">{Math.round(l.cachedPrefixShare * 100)}%</span>
                  <Est line={l} field="cachedPrefixShare" />
                </label>
                <input id={`pre-${l.id}`} type="range" min={0} max={100} step={5} className="mt-2 w-full accent-brand" value={Math.round(l.cachedPrefixShare * 100)} onChange={(e) => update(l.id, { cachedPrefixShare: Number(e.target.value) / 100 })} aria-describedby={`pre-help-${l.id}`} />
                <p id={`pre-help-${l.id}`} className="text-xs text-muted">System prompt and shared context that is identical every time.</p>
              </div>
              <div>
                <label htmlFor={`bat-${l.id}`} className="text-sm font-semibold">
                  Requests that can wait 24h: <span className="num">{Math.round(l.batchableShare * 100)}%</span>
                  <Est line={l} field="batchableShare" />
                </label>
                <input id={`bat-${l.id}`} type="range" min={0} max={100} step={5} className="mt-2 w-full accent-brand" value={Math.round(l.batchableShare * 100)} onChange={(e) => update(l.id, { batchableShare: Number(e.target.value) / 100 })} aria-describedby={`bat-help-${l.id}`} />
                <p id={`bat-help-${l.id}`} className="text-xs text-muted">Nightly jobs, backfills, evals, anything not user-facing.</p>
              </div>
              <div className="flex flex-wrap gap-x-6 gap-y-2 sm:col-span-2">
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" className="h-4 w-4 accent-brand" checked={l.alreadyCaching} onChange={(e) => setLines((ls) => ls.map((x) => (x.id === l.id ? { ...x, alreadyCaching: e.target.checked } : x)))} />
                  I already use prompt caching here
                </label>
                <label className="flex items-center gap-2 text-sm">
                  <input type="checkbox" className="h-4 w-4 accent-brand" checked={l.alreadyBatching} onChange={(e) => setLines((ls) => ls.map((x) => (x.id === l.id ? { ...x, alreadyBatching: e.target.checked } : x)))} />
                  I already use the batch API here
                </label>
              </div>
            </div>
            {lines.length > 1 && (
              <button type="button" onClick={() => setLines((ls) => ls.filter((x) => x.id !== l.id))} className="mt-4 text-sm font-semibold text-muted underline underline-offset-2">
                Remove this line
              </button>
            )}
          </fieldset>
        ))}
        <div className="flex flex-wrap items-center gap-3">
          {lines.length < MAX_LINES && (
            <button type="button" onClick={() => setLines((ls) => [...ls, newLine({ label: `Workload ${ls.length + 1}` })])} className="rounded-lg border border-line bg-white px-4 py-2.5 text-sm font-semibold">
              + Add another workload
            </button>
          )}
          <button type="submit" disabled={busy !== null} className="rounded-lg bg-brand px-6 py-3 text-base font-bold text-white shadow-sm hover:bg-brand-2 disabled:opacity-60">
            {busy === "calc" ? "Calculating…" : "Show my savings →"}
          </button>
        </div>
        <div aria-live="assertive">{error && <p role="alert" className="rounded-lg bg-warn-soft px-3 py-2 text-sm text-warn">{error}</p>}</div>
      </form>
      )}
    </div>
  );
}
