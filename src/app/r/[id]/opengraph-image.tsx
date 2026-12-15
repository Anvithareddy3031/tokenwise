import { ImageResponse } from "next/og";
import { usd } from "@/lib/format";
import { getStore } from "@/lib/store";

export const alt = "Tokenwise LLM cost report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = /^[a-z0-9]{10}$/.test(id) ? await getStore().getReport(id) : null;
  const t = report?.result.totals;
  const efficient = report?.result.verdict === "efficient";
  const big = !t ? "" : efficient ? "Already efficient" : `${usd(t.totalSavingsAnnual)}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0f1419", color: "white", padding: 64, fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", fontSize: 34, fontWeight: 700 }}>
          <div style={{ width: 34, height: 34, borderRadius: 8, background: "#19a67a", marginRight: 14 }} />
          Tokenwise
        </div>
        {t ? (
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 34, color: "#b8c2cc" }}>{efficient ? "This LLM stack is" : "Potential LLM savings"}</div>
            <div style={{ display: "flex", alignItems: "baseline", fontSize: efficient ? 110 : 150, fontWeight: 800, color: "#34d3a0", lineHeight: 1.05 }}>
              {big}
              {!efficient && <span style={{ fontSize: 52, color: "#b8c2cc", marginLeft: 18, fontWeight: 600 }}>/ year</span>}
            </div>
            <div style={{ marginTop: 18, fontSize: 36, color: "#e5e9ee" }}>
              {`${usd(t.currentMonthly)}/mo today → ${usd(t.optimisedMonthly)}/mo optimised`}
            </div>
          </div>
        ) : (
          <div style={{ fontSize: 80, fontWeight: 800 }}>How much could your LLM bill drop?</div>
        )}
        <div style={{ fontSize: 28, color: "#b8c2cc" }}>Check yours free · no login</div>
      </div>
    ),
    size,
  );
}
