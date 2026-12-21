import Link from "next/link";

const features = [
  { title: "Fallback chains", body: "Give any model up to three fallbacks. If it fails before the first token, the next one answers and the response says which." },
  { title: "Key failover", body: "Add up to three keys per provider. A 429, bad key or outage on one moves the request to the next, before any fallback model." },
  { title: "Prompt caching", body: "Anthropic cache_control breakpoints pass through on messages and tools, so long agent prompts are read back at the cached price." },
  { title: "300 RPM, 50 streams", body: "Per workspace, with no monthly call cap. Long reasoning streams get keepalives instead of timing out." },
  { title: "Zero prompt logs", body: "Same rule as managed workspaces: prompt and response bodies are never stored. Only token counts and timing." },
  { title: "Encrypted keys", body: "Provider keys are encrypted with AES-256. The dashboard only ever shows a short suffix." }
];

export default function ByokSection() {
  return (
    <section id="byok" aria-labelledby="byok-heading" className="section">
      <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div>
          <p className="text-[14px] font-medium text-[var(--accent)]">Bring your own keys</p>
          <h2 id="byok-heading" className="font-display mt-2 text-[clamp(30px,3.6vw,42px)] leading-[1.08]">
            Use your OpenAI, Anthropic and DeepSeek keys. Pay Basktre $0.
          </h2>
          <p className="mt-4 max-w-[44ch] text-[17px] leading-[1.65] text-[var(--text-2)]">
            Your provider bills you directly. Basktre adds no per-token fee, holds nothing in a wallet and caps nothing
            per month. You still get one endpoint, failover and usage by key.
          </p>
          <div className="mt-8 overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)] text-[15px]">
            <table className="w-full border-collapse">
              <caption className="sr-only">Managed and BYOK workspaces compared</caption>
              <thead className="bg-[var(--surface-sunken)] text-left text-[13px] text-[var(--text-3)]">
                <tr>
                  <th scope="col" className="px-4 py-2.5 font-medium"></th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Managed</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">BYOK</th>
                </tr>
              </thead>
              <tbody className="[&_td]:px-4 [&_td]:py-2.5 [&_th]:px-4 [&_th]:py-2.5 [&_tr]:border-t [&_tr]:border-[var(--border)]">
                <tr><th scope="row" className="text-left font-medium">Basktre charge</th><td>Listed token prices</td><td className="font-semibold">$0</td></tr>
                <tr><th scope="row" className="text-left font-medium">Keys</th><td>Ours</td><td>Yours</td></tr>
                <tr><th scope="row" className="text-left font-medium"><code className="font-mono text-[13px]">auto</code></th><td>Yes</td><td>Name a model</td></tr>
              </tbody>
            </table>
          </div>
          <Link href="/byok-llm-gateway" className="mt-6 inline-block py-1 text-[15px] font-medium text-[var(--accent)] underline-offset-4 hover:underline">
            How BYOK works →
          </Link>
        </div>
        <dl className="grid content-start gap-x-10 gap-y-8 sm:grid-cols-2">
          {features.map((f) => (
            <div key={f.title} className="border-t border-[var(--text)] pt-4">
              <dt className="text-[16px] font-semibold">{f.title}</dt>
              <dd className="mt-1.5 text-[15px] leading-[1.6] text-[var(--text-2)]">{f.body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
