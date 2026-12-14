const lines: [string, string][] = [
  ["Requested", "auto"],
  ["Served by", "claude-haiku-4-5"],
  ["Fallback used", "No"],
  ["Input tokens", "1,240"],
  ["Output tokens", "312"]
];

const stored = [
  { item: "Prompt text", kept: false },
  { item: "Model response", kept: false },
  { item: "Token counts, for billing", kept: true },
  { item: "Model used and latency", kept: true }
];

export default function ReceiptSection() {
  return (
    <section className="mx-auto grid max-w-[1120px] items-start gap-14 px-6 py-20 lg:grid-cols-2 lg:px-12 lg:py-28">
      <div>
        <h2 className="font-display text-[clamp(30px,3.6vw,42px)] leading-[1.08]">Every request is accounted for.</h2>
        <p className="mt-4 max-w-[46ch] text-[17px] leading-[1.65] text-[var(--text-2)]">
          Each response names the model that answered and, when a fallback stepped in, the model it replaced. Your
          dashboard shows the cost of every key and model. The content of your requests is never kept.
        </p>

        <h3 className="mt-10 text-[16px] font-semibold">What Basktre keeps</h3>
        <dl className="mt-3 divide-y divide-[var(--border)] border-y border-[var(--border)]">
          {stored.map(({ item, kept }) => (
            <div key={item} className="flex items-center justify-between py-3 text-[15px]">
              <dt className="text-[var(--text-2)]">{item}</dt>
              <dd className={`font-medium ${kept ? "text-[var(--text)]" : "text-[var(--success)]"}`}>{kept ? "Kept" : "Never stored"}</dd>
            </div>
          ))}
        </dl>

        <h3 className="mt-10 text-[16px] font-semibold">What you pay</h3>
        <p className="mt-2 max-w-[46ch] text-[15px] leading-[1.65] text-[var(--text-2)]">
          A 4% fee is added on top when you add funds to your wallet. After that, every model is billed at its listed price per token,
          with no markup, no subscription and no per-seat charge.
        </p>
      </div>

      <figure
        aria-label="Example request receipt"
        className="receipt mx-auto w-full max-w-[420px] bg-[var(--surface-sunken)] px-7 pb-6 pt-8 text-[15px] lg:mt-2"
      >
        <div className="flex justify-between border-b border-dashed border-[var(--text-3)] pb-3 font-semibold">
          <span>Request</span>
          <code className="font-mono text-[14px]">req_8f2c41a9</code>
        </div>
        <dl>
          {lines.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 border-b border-[var(--border)] py-2.5">
              <dt className="text-[var(--text-2)]">{k}</dt>
              <dd className="font-mono text-[14px]">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="flex items-baseline justify-between border-b border-dashed border-[var(--text-3)] py-4 font-semibold">
          <span>Model cost</span>
          <strong className="font-mono text-[26px] font-medium">$0.0021</strong>
        </div>
        <p className="mt-4 flex items-center gap-2 text-[14px] font-medium text-[var(--success)]">
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            <circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <path d="M4.8 8.2l2.1 2.1 4.3-4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Prompt and response not stored
        </p>
        <figcaption className="mt-4 text-[13px] text-[var(--text-3)]">Sample request. Figures are illustrative.</figcaption>
      </figure>
    </section>
  );
}
