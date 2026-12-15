import { siteUrl } from "./http";

export interface ReportEmail {
  to: string;
  reportId: string;
  monthlySavings: number;
  annualSavings: number;
  kind: "report" | "price_alerts";
}

/** Sends via Resend. Returns false (and never throws) if email is not configured or fails. */
export async function sendReportEmail(m: ReportEmail, fetchImpl: typeof fetch = fetch): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) return false;
  const url = `${siteUrl()}/r/${m.reportId}`;
  const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
  const subject =
    m.kind === "price_alerts"
      ? "You're on the list: we'll tell you when prices drop for your stack"
      : `Your LLM cost report: ${money(m.annualSavings)}/year in potential savings`;
  const html = `<div style="font-family:system-ui,sans-serif;max-width:520px;margin:auto;color:#111">
<h2 style="margin:0 0 8px">${m.kind === "price_alerts" ? "We'll watch prices for you" : "Your report is saved"}</h2>
<p>Potential savings on your workload: <strong>${money(m.monthlySavings)}/month</strong> (${money(m.annualSavings)}/year).</p>
<p><a href="${url}" style="background:#111;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none;display:inline-block">Open your report</a></p>
<p style="color:#666;font-size:13px">This link is public but unguessable. It never shows your email or company. Estimates use list prices checked on the date shown in the report.</p></div>`;
  try {
    const res = await fetchImpl("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: m.to, subject, html }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
