"use client";

import { useState } from "react";

export default function ShareBar({ url, text }: { url: string; text: string }) {
  const [copied, setCopied] = useState(false);
  const tweet = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          } catch {
            window.prompt("Copy this link", url);
          }
        }}
        className="rounded-lg border border-line bg-white px-4 py-2 text-sm font-semibold"
      >
        {copied ? "Link copied" : "Copy share link"}
      </button>
      <a href={tweet} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-line bg-white px-4 py-2 text-sm font-semibold">
        Share on X
      </a>
      <span className="text-xs text-muted" aria-live="polite">Public link shows models, volumes and savings only.</span>
    </div>
  );
}
