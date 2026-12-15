import type { LeverId } from "@/lib/engine";
import { usd } from "@/lib/format";

const META: Record<LeverId, { label: string; color: string; note: string }> = {
  downgrade: { label: "Cheaper model", color: "#0b6b50", note: "Switch to the cheapest model that meets your quality bar" },
  caching: { label: "Prompt caching", color: "#1d5fd1", note: "Cache the repeated prefix on the recommended model" },
  batch: { label: "Batch API", color: "#6b3fb8", note: "50% off the share of traffic that can wait 24h" },
  routing: { label: "Routing", color: "#a35a00", note: "Easy requests go to a small model" },
  committed: { label: "Committed capacity", color: "#4b5563", note: "Flat 20% off with Meterline (extra, not self-serve)" },
};
const ORDER: LeverId[] = ["downgrade", "caching", "batch", "routing", "committed"];

export default function LeverChart({ levers }: { levers: Record<LeverId, number> }) {
  const max = Math.max(1, ...ORDER.map((k) => levers[k]));
  return (
    <figure>
      <figcaption className="sr-only">Monthly savings contributed by each lever, applied in the order shown</figcaption>
      <ol className="space-y-3">
        {ORDER.map((k, i) => {
          const v = levers[k];
          return (
            <li key={k} className="grid grid-cols-[7.5rem_1fr_5.5rem] items-center gap-3 sm:grid-cols-[10rem_1fr_6rem]">
              <div>
                <div className="text-sm font-semibold"><span className="num text-muted">{i + 1}.</span> {META[k].label}</div>
                <div className="hidden text-xs text-muted sm:block">{META[k].note}</div>
              </div>
              <div className="h-6 rounded-md bg-line/60" aria-hidden>
                <div className="h-6 rounded-md" style={{ width: `${Math.max(v > 0 ? 2 : 0, (v / max) * 100)}%`, background: META[k].color }} />
              </div>
              <div className="num text-right text-sm font-bold">{usd(v)}<span className="font-normal text-muted">/mo</span></div>
            </li>
          );
        })}
      </ol>
    </figure>
  );
}
