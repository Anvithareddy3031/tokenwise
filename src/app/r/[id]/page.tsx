import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ReportView from "@/components/ReportView";
import { usd } from "@/lib/format";
import { siteUrl } from "@/lib/http";
import { getStore } from "@/lib/store";

type Props = { params: Promise<{ id: string }> };

async function load(id: string) {
  if (!/^[a-z0-9]{10}$/.test(id)) return null;
  return getStore().getReport(id);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const report = await load(id);
  if (!report) return { title: "Report not found", robots: { index: false } };
  const t = report.result.totals;
  const efficient = report.result.verdict === "efficient";
  const title = efficient ? "Already efficient: an LLM cost report" : `${usd(t.totalSavingsAnnual)}/year in potential LLM savings`;
  const description = efficient
    ? `Spend ${usd(t.currentMonthly)}/mo. Tokenwise found almost nothing to cut. Check yours free.`
    : `From ${usd(t.currentMonthly)}/mo to ${usd(t.optimisedMonthly)}/mo with a cheaper model, caching, batch and routing. Check yours free.`;
  const image = `${siteUrl()}/r/${id}/opengraph-image`;
  return {
    title,
    description,
    openGraph: { title, description, type: "article", url: `${siteUrl()}/r/${id}`, images: [{ url: image, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
    // Unguessable but public: let people share it, keep it out of search results.
    robots: { index: false, follow: true },
  };
}

export default async function ReportPage({ params }: Props) {
  const { id } = await params;
  const report = await load(id);
  if (!report) notFound();
  return <ReportView report={report} url={`${siteUrl()}/r/${id}`} />;
}
