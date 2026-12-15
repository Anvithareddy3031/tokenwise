import type { StoredReport } from "@/lib/store";
import { MODEL_BY_ID, QUALITY_LABELS, TASK_LABELS, PRICES_CHECKED } from "@/lib/models";
import { compact, pct, usd } from "@/lib/format";
import LeverChart from "./LeverChart";
import LeadForm from "./LeadForm";
import ShareBar from "./ShareBar";

export default function ReportView({ report, url }: { report: StoredReport; url: string }) {
  const { result, workload, id } = report;
  const t = result.totals;
  const big = result.verdict === "big_savings";
  const efficient = result.verdict === "efficient";
  const shareText = efficient
    ? "I checked my LLM bill with Tokenwise: already efficient."
    : `Tokenwise says I can cut ${usd(t.totalSavingsAnnual)}/yr from my LLM bill.`;

  return (
    <main id="main" className="mx-auto max-w-5xl px-5 py-10">
      <p className="text-sm font-semibold uppercase tracking-wider text-brand">Your LLM cost report</p>

      <section aria-labelledby="headline" className="mt-3 rounded-3xl border border-line bg-card p-6 shadow-sm sm:p-10">
        <h1 id="headline" className="sr-only">Report summary</h1>
        {efficient ? (
          <div>
            <p className="text-3xl font-extrabold tracking-tight sm:text-5xl">Your setup is already efficient.</p>
            <p className="mt-3 max-w-2xl text-lg text-ink-2">
              We found only <strong className="num">{usd(t.selfServeSavingsMonthly)}/month</strong> of self-serve savings on a{" "}
              <strong className="num">{usd(t.currentMonthly)}/month</strong> bill. We won&apos;t invent more than that.
            </p>
          </div>
        ) : (
          <div>
            <p className="text-lg text-ink-2">You could save</p>
            <p className="num text-5xl font-extrabold tracking-tight text-brand sm:text-7xl">
              {usd(t.totalSavingsAnnual)}
              <span className="text-2xl font-bold text-ink-2 sm:text-3xl"> / year</span>
            </p>
            <p className="mt-2 text-ink-2">
              That&apos;s <strong className="num">{usd(t.totalSavingsMonthly)}/month</strong>, of which{" "}
              <strong className="num">{usd(t.selfServeSavingsMonthly)}/month</strong> you can do yourself and{" "}
              <strong className="num">{usd(t.levers.committed)}/month</strong> comes from committed capacity.
            </p>
          </div>
        )}
        <dl className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-paper p-4">
            <dt className="text-sm text-muted">Spend today</dt>
            <dd className="num text-3xl font-bold">{usd(t.currentMonthly)}<span className="text-base font-normal text-muted">/mo</span></dd>
          </div>
          <div className="rounded-2xl bg-brand-soft p-4">
            <dt className="text-sm text-brand-2">Optimised (self-serve)</dt>
            <dd className="num text-3xl font-bold text-brand-2">{usd(t.optimisedMonthly)}<span className="text-base font-normal">/mo</span></dd>
          </div>
          <div className="rounded-2xl bg-paper p-4">
            <dt className="text-sm text-muted">With Meterline commit (−20%)</dt>
            <dd className="num text-3xl font-bold">{usd(t.committedMonthly)}<span className="text-base font-normal text-muted">/mo</span></dd>
          </div>
        </dl>
      </section>

      <div className="mt-5"><ShareBar url={url} text={shareText} /></div>

      {big && (
        <section aria-labelledby="cta-h" className="mt-8 rounded-3xl bg-ink p-6 text-white sm:p-8">
          <h2 id="cta-h" className="text-2xl font-bold tracking-tight">There&apos;s real money here: {usd(t.totalSavingsMonthly)} a month.</h2>
          <p className="mt-2 max-w-2xl text-white/80">
            Meterline&apos;s committed-capacity pricing is the {usd(t.levers.committed)}/month lever you can&apos;t pull alone, and we can help you validate and roll out the other {usd(t.selfServeSavingsMonthly)}.
          </p>
          <div className="mt-5 rounded-2xl bg-white p-5 text-ink">
            <LeadForm reportId={id} offerCall mode="report" />
          </div>
        </section>
      )}

      <section aria-labelledby="levers-h" className="mt-10">
        <h2 id="levers-h" className="text-2xl font-bold tracking-tight">Where the savings come from</h2>
        <p className="mt-1 text-muted">Applied in this order, each on the result of the previous one, so nothing is counted twice.</p>
        <div className="mt-5 rounded-2xl border border-line bg-card p-5"><LeverChart levers={t.levers} /></div>
      </section>

      <section aria-labelledby="lines-h" className="mt-10">
        <h2 id="lines-h" className="text-2xl font-bold tracking-tight">Line by line</h2>
        <div className="mt-5 space-y-6">
          {result.lines.map((l) => {
            const input = workload.lines.find((x) => x.id === l.lineId);
            const cur = MODEL_BY_ID[l.currentModelId];
            const rec = MODEL_BY_ID[l.recommendedModelId];
            const saved = l.currentCost - l.optimisedCost;
            return (
              <article key={l.lineId} className="rounded-2xl border border-line bg-card p-5 sm:p-6">
                <header className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-lg font-bold">{l.label}</h3>
                  {input && (
                    <p className="text-sm text-muted">
                      {TASK_LABELS[input.task]} · <span className="num">{compact(input.requestsPerMonth)}</span> req/mo · <span className="num">{input.inputTokens.toLocaleString()}</span> in / <span className="num">{input.outputTokens.toLocaleString()}</span> out tokens · {QUALITY_LABELS[input.quality]}
                      {input.cachedPrefixShare > 0 && <> · {pct(input.cachedPrefixShare)} cacheable</>}
                      {input.batchableShare > 0 && <> · {pct(input.batchableShare)} can wait</>}
                    </p>
                  )}
                </header>
                <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-lg">
                  <span>{cur.name} <span className="num font-bold">{usd(l.currentCost)}</span></span>
                  <span aria-label="becomes" className="text-muted">→</span>
                  <span>{rec.name}{l.routing ? ` + ${MODEL_BY_ID[l.routing.toModelId].name}` : ""} <span className="num font-bold text-brand">{usd(l.optimisedCost)}</span></span>
                  <span className="rounded-full bg-brand-soft px-3 py-1 text-sm font-bold text-brand-2">saves <span className="num">{usd(saved)}</span>/mo</span>
                </p>
                <p className="mt-2 text-ink-2">{l.reason}</p>
                {l.qualityGap && (
                  <p className="mt-2 rounded-lg bg-warn-soft px-3 py-2 text-sm text-warn">
                    Heads up: {cur.name} sits below the tier you said you need for this task. No savings were counted from switching models.
                  </p>
                )}
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left text-sm">
                    <caption className="pb-2 text-left text-xs font-semibold uppercase tracking-wider text-muted">Top three options for this line</caption>
                    <thead>
                      <tr className="border-b border-line text-muted">
                        <th scope="col" className="py-2 pr-3 font-semibold">Model</th>
                        <th scope="col" className="py-2 pr-3 font-semibold">Tier</th>
                        <th scope="col" className="py-2 pr-3 font-semibold">$/M in · out</th>
                        <th scope="col" className="py-2 pr-3 font-semibold">Est. cost/mo</th>
                        <th scope="col" className="py-2 font-semibold">Trade-off</th>
                      </tr>
                    </thead>
                    <tbody>
                      {l.topOptions.map((o, i) => (
                        <tr key={o.modelId} className="border-b border-line/60 align-top">
                          <th scope="row" className="py-2 pr-3 font-semibold">{i === 0 && <span className="mr-1 text-brand">★</span>}{o.name}</th>
                          <td className="py-2 pr-3 capitalize">{o.tier}</td>
                          <td className="num py-2 pr-3">${o.inputPerM} · ${o.outputPerM}</td>
                          <td className="num py-2 pr-3 font-semibold">{usd(o.monthlyCost)}</td>
                          <td className="py-2 text-ink-2">{o.tradeoff}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="mt-2 text-xs text-muted">Option costs include caching and batch where they help. ★ = lowest cost that meets your quality bar.</p>
              </article>
            );
          })}
        </div>
      </section>

      {!big && (
        <section aria-labelledby="save-h" className="mt-10 rounded-3xl border border-line bg-card p-6 sm:p-8">
          <h2 id="save-h" className="text-2xl font-bold tracking-tight">
            {efficient ? "Nothing big to fix. Want to know when that changes?" : "Save this report"}
          </h2>
          <p className="mb-4 mt-1 text-muted">
            {efficient
              ? "Prices move every few weeks. We'll email you when a price change makes a different setup cheaper for your stack."
              : "Enter your email to get the link, and we'll tell you when prices drop for your stack."}
          </p>
          <LeadForm reportId={id} offerCall={false} mode={efficient ? "price_alerts" : "report"} />
        </section>
      )}
      {big && (
        <section className="mt-10 rounded-3xl border border-line bg-card p-6 sm:p-8">
          <h2 className="text-xl font-bold tracking-tight">Not ready to talk? Get the report by email.</h2>
          <p className="mb-4 mt-1 text-muted">We&apos;ll also tell you when prices drop for your stack.</p>
          <LeadForm reportId={id} offerCall={false} mode="price_alerts" />
        </section>
      )}

      <section aria-labelledby="assump-h" className="mt-10">
        <h2 id="assump-h" className="text-lg font-bold">Assumptions behind these numbers</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink-2">
          {result.assumptions.map((a) => <li key={a}>{a}</li>)}
          <li>Prices checked {PRICES_CHECKED} against each provider&apos;s official pricing page (sources are listed in the repo&apos;s PRICING_SOURCES.md).</li>
        </ul>
      </section>
    </main>
  );
}
