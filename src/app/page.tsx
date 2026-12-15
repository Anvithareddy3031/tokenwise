import Calculator from "@/components/Calculator";

const FAQ = [
  { q: "Is my data stored?", a: "Only what you choose to share. The numbers you submit are saved so your report has a link. Your email and company are stored only if you enter them, and never appear on the public report page. The plain-English text you type is sent to an LLM to fill the form and is not saved by us." },
  { q: "How accurate is this?", a: "Prices come from each provider's official page and the arithmetic is deterministic, so cost figures are exact for the numbers you enter. What's an estimate: your token counts, how much of a prefix actually hits a cache, and whether a cheaper model is good enough for your task. Treat savings as a ceiling and run an eval before switching." },
  { q: "Does an AI calculate my savings?", a: "No. AI is used only to turn your description into form fields, and you review every field. All cost and recommendation logic is plain code you can read on GitHub." },
  { q: "Why would a cheaper model be good enough?", a: "We group models into quality tiers per task type and only suggest models whose tier meets the bar you set. 'Must stay frontier' only ever shows frontier-tier models." },
  { q: "What does Meterline get out of this?", a: "Meterline sells committed-capacity pricing on LLM APIs. If your report shows large savings we offer a call. You never need to talk to us to use the report." },
];

export default function Home() {
  return (
    <main id="main" className="mx-auto max-w-5xl px-5 pb-10 pt-12 sm:pt-16">
      <section aria-labelledby="hero" className="max-w-3xl">
        <h1 id="hero" className="text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
          Find the waste in your LLM bill in two minutes.
        </h1>
        <p className="mt-4 text-lg text-ink-2 sm:text-xl">
          Describe your workload. Get a source-backed breakdown of cheaper models, caching, batch and routing, with the exact dollars saved. Free, no login.
        </p>
        <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-1 text-sm font-medium text-muted">
          <li>✓ 6 providers, 19 models</li>
          <li>✓ Every price cites an official page</li>
          <li>✓ Maths is code, not AI</li>
        </ul>
      </section>
      <div className="mt-10"><Calculator /></div>
      <section aria-labelledby="faq" className="defer-render mt-20">
        <h2 id="faq" className="text-2xl font-bold tracking-tight">Questions</h2>
        <div className="mt-4 divide-y divide-line rounded-2xl border border-line bg-card">
          {FAQ.map((f) => (
            <details key={f.q} className="group p-5">
              <summary className="cursor-pointer list-none font-semibold marker:content-none">{f.q}</summary>
              <p className="mt-2 text-ink-2">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
