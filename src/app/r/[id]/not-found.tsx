import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="mx-auto max-w-2xl px-5 py-20">
      <h1 className="text-3xl font-extrabold tracking-tight">We can&apos;t find that report.</h1>
      <p className="mt-3 text-ink-2">The link may be mistyped. You can build a fresh one in about two minutes.</p>
      <Link href="/" className="mt-6 inline-block rounded-lg bg-brand px-5 py-3 font-bold text-white">Check my LLM costs</Link>
    </main>
  );
}
