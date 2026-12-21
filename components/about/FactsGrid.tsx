const facts = [
  ["Models", "OpenAI GPT, Anthropic Claude and DeepSeek, with live availability on the models page"],
  ["Compatibility", "OpenAI Chat Completions and Anthropic Messages formats"],
  ["Routing", "Automatic cost-aware routing, pinned models, and up to 3 fallbacks per model"],
  ["Data", "Prompt and response content is never stored"],
  ["Pricing", "Listed model prices with zero token markup. INR top-ups add a 4% fee, 18% GST and a 2% FX spread. BYOK costs $0"],
  ["Company", "Operated by Microstack Labs"]
];

export default function FactsGrid() {
  return (
    <section className="mx-auto max-w-[1120px] px-6 pb-16 lg:px-12 lg:pb-20">
      <h2 className="font-display text-[clamp(28px,3.4vw,40px)] leading-[1.1]">Basktre at a glance</h2>
      <dl className="mt-8 divide-y divide-[var(--border)] border-y border-[var(--border)]">
        {facts.map(([k, v]) => (
          <div key={k} className="grid gap-1 py-4 sm:grid-cols-[200px_1fr] sm:gap-8">
            <dt className="font-semibold">{k}</dt>
            <dd className="text-[var(--text-2)]">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
