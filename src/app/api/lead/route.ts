import { sendReportEmail } from "@/lib/email";
import { clientIpHash, json, readJson } from "@/lib/http";
import { leadSchema } from "@/lib/schema";
import { getStore } from "@/lib/store";

export async function POST(req: Request) {
  let parsed;
  try {
    parsed = leadSchema.safeParse(await readJson(req, 3000));
  } catch {
    return json({ error: "Malformed request" }, 400);
  }
  if (!parsed.success) return json({ error: "Please enter a valid email." }, 400);
  const lead = parsed.data;
  // Honeypot filled in => pretend success, store nothing.
  if (lead.website) return json({ ok: true });

  const store = getStore();
  const ip = clientIpHash(req);
  if (!(await store.rateLimit(`lead:h:${ip}`, 3600, 5)) || !(await store.rateLimit(`lead:e:${lead.email}`, 86400, 3))) {
    return json({ error: "Too many requests. Try again later." }, 429);
  }
  const report = await store.getReport(lead.reportId);
  if (!report) return json({ error: "Report not found." }, 404);

  await store.saveLead({
    email: lead.email,
    company: lead.company,
    role: lead.role,
    spendBand: lead.spendBand,
    reportId: lead.reportId,
    kind: lead.kind,
    wantsCall: lead.wantsCall,
  });
  const emailed = await sendReportEmail({
    to: lead.email,
    reportId: lead.reportId,
    monthlySavings: report.result.totals.totalSavingsMonthly,
    annualSavings: report.result.totals.totalSavingsAnnual,
    kind: lead.kind,
  });
  return json({ ok: true, emailed });
}
