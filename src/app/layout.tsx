import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import { siteUrl } from "@/lib/http";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: "Tokenwise: find out how much your LLM bill can drop",
  description:
    "Describe your LLM workload in plain English and get an instant, source-backed cost breakdown: cheaper models, caching, batch and routing savings. Free, no login.",
  openGraph: { type: "website", siteName: "Tokenwise", title: "Tokenwise: find out how much your LLM bill can drop" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#fbfaf7" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-white focus:px-3 focus:py-2"
        >
          Skip to content
        </a>
        <header className="border-b border-line bg-paper">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
            <Link href="/" className="flex items-center gap-2 text-lg font-bold tracking-tight">
              <span aria-hidden className="inline-block h-5 w-5 rounded-md bg-brand" />
              Tokenwise
            </Link>
            <span className="text-sm text-muted">A free tool by Meterline</span>
          </div>
        </header>
        {children}
        <footer className="mt-20 border-t border-line">
          <div className="mx-auto max-w-5xl px-5 py-8 text-sm text-muted">
            Prices are list prices from each provider&apos;s official page, last checked 15 Dec 2026. These are estimates, not
            quotes. Quality tiers are a screening heuristic: test on your own data before switching.
          </div>
        </footer>
      </body>
    </html>
  );
}
