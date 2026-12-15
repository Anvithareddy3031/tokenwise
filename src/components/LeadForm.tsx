"use client";

import { useState } from "react";

interface Props {
  reportId: string;
  offerCall: boolean;
  mode: "report" | "price_alerts";
}

const field = "w-full rounded-lg border border-line bg-white px-3 py-2 text-[15px] shadow-sm focus:border-brand";

export default function LeadForm({ reportId, offerCall, mode }: Props) {
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [msg, setMsg] = useState<string | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("sending");
    setMsg(null);
    const body = {
      email: String(f.get("email") ?? ""),
      company: String(f.get("company") ?? "") || undefined,
      role: String(f.get("role") ?? "") || undefined,
      spendBand: String(f.get("spendBand") ?? "") || undefined,
      wantsCall: f.get("wantsCall") === "on",
      website: String(f.get("website") ?? ""),
      reportId,
      kind: mode,
    };
    try {
      const res = await fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong.");
      setState("done");
    } catch (err) {
      setState("idle");
      setMsg(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  if (state === "done") {
    return (
      <p role="status" className="rounded-lg bg-brand-soft px-4 py-3 text-brand-2">
        {mode === "price_alerts"
          ? "Done. We'll email you when prices change in a way that moves your numbers."
          : "Saved. If email is configured you'll get the link shortly; the report also stays at this URL."}
      </p>
    );
  }
  return (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label htmlFor="email" className="text-sm font-semibold">Work email</label>
        <input id="email" name="email" type="email" required autoComplete="email" className={field} placeholder="you@company.com" />
      </div>
      <div>
        <label htmlFor="company" className="text-sm font-semibold">Company <span className="font-normal text-muted">(optional)</span></label>
        <input id="company" name="company" autoComplete="organization" maxLength={120} className={field} />
      </div>
      <div>
        <label htmlFor="role" className="text-sm font-semibold">Role <span className="font-normal text-muted">(optional)</span></label>
        <input id="role" name="role" autoComplete="organization-title" maxLength={120} className={field} />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="spendBand" className="text-sm font-semibold">Monthly LLM spend <span className="font-normal text-muted">(optional)</span></label>
        <select id="spendBand" name="spendBand" className={field} defaultValue="">
          <option value="">Prefer not to say</option>
          <option value="<1k">Under $1K</option>
          <option value="1k-10k">$1K – $10K</option>
          <option value="10k-50k">$10K – $50K</option>
          <option value="50k+">$50K+</option>
        </select>
      </div>
      {/* Honeypot: hidden from people and assistive tech, bots fill it in. */}
      <div aria-hidden className="absolute -left-[9999px]">
        <label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
      </div>
      {offerCall && mode === "report" && (
        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <input type="checkbox" name="wantsCall" className="h-4 w-4 accent-brand" />
          Yes, I&apos;d like a call with Meterline about capturing these savings
        </label>
      )}
      <div className="sm:col-span-2">
        <button disabled={state === "sending"} className="rounded-lg bg-ink px-5 py-3 text-sm font-bold text-white disabled:opacity-60">
          {state === "sending" ? "Saving…" : mode === "price_alerts" ? "Tell me when prices drop" : "Email me this report"}
        </button>
        <p className="mt-2 text-xs text-muted">We store your email and these answers to send the report and, if you ticked it, follow up. No spam; the public link never shows them.</p>
        <div aria-live="polite">{msg && <p role="alert" className="mt-2 text-sm text-warn">{msg}</p>}</div>
      </div>
    </form>
  );
}
