import Link from "next/link";
import { TOPUP_EXAMPLE as X } from "@/lib/facts";

const rows: [string, string][] = [
  ["Wallet credit", X.credit],
  ["Platform fee (4%)", X.fee],
  [`GST (18% of ${X.taxable})`, X.gst]
];

const points = [
  { title: "USD wallet, zero token markup", body: "Every model is billed at its listed price per token, in dollars. No subscription, no per-seat fee." },
  { title: "Top up in rupees over UPI", body: "Pay ₹100 to ₹1,00,000 through Cashfree. The 4% platform fee, 18% GST and 2% FX spread are all shown before you pay." },
  { title: "GST invoices on request", body: "Add your GSTIN at checkout for input tax credit. We issue GST invoices by hand when you ask for one." },
  { title: "$1 to start, or $0 with BYOK", body: "Eligible new accounts get $1 of credit with no card. BYOK workspaces never need a top-up." }
];

export default function PricingIndia() {
  return (
    <section id="pricing" aria-labelledby="pricing-heading" className="section">
      <div className="grid items-start gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
        <div>
          <h2 id="pricing-heading" className="font-display text-[clamp(30px,3.6vw,42px)] leading-[1.08]">
            Pay in rupees, spend in dollars, see every charge.
          </h2>
          <p className="mt-4 max-w-[50ch] text-[17px] leading-[1.65] text-[var(--text-2)]">
            Indian cards often get declined on foreign API billing pages. With Basktre you top up a USD wallet over UPI
            and call GPT, Claude and DeepSeek from it.
          </p>
          <dl className="mt-8 grid gap-x-10 gap-y-7 sm:grid-cols-2">
            {points.map((p) => (
              <div key={p.title}>
                <dt className="text-[16px] font-semibold">{p.title}</dt>
                <dd className="mt-1.5 text-[15px] leading-[1.6] text-[var(--text-2)]">{p.body}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[15px] font-medium">
            <Link href="/upi-llm-api" className="py-1 text-[var(--accent)] underline-offset-4 hover:underline">Paying with UPI →</Link>
            <Link href="/llm-api-cost-calculator" className="py-1 text-[var(--accent)] underline-offset-4 hover:underline">Estimate a workload →</Link>
          </div>
        </div>

        <figure aria-labelledby="topup-caption" className="receipt mx-auto w-full max-w-[420px] bg-[var(--surface-sunken)] px-6 pb-6 pt-8 text-[15px] sm:px-7">
          <div className="flex justify-between border-b border-dashed border-[var(--text-3)] pb-3 font-semibold">
            <span>UPI top-up</span>
            <span className="font-mono text-[14px] font-medium">at {X.rate}/USD</span>
          </div>
          <dl>
            {rows.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 border-b border-[var(--border)] py-2.5">
                <dt className="text-[var(--text-2)]">{k}</dt>
                <dd className="font-mono text-[14px]">{v}</dd>
              </div>
            ))}
            <div className="flex items-baseline justify-between gap-4 border-b border-dashed border-[var(--text-3)] py-3.5 font-semibold">
              <dt>You pay</dt>
              <dd className="font-mono text-[22px] font-medium">{X.total}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-[var(--border)] py-2.5">
              <dt className="text-[var(--text-2)]">Rate with 2% FX spread</dt>
              <dd className="font-mono text-[14px]">{X.effectiveRate}/USD</dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-3.5 font-semibold">
              <dt>Added to wallet</dt>
              <dd className="font-mono text-[22px] font-medium text-[var(--success)]">{X.usdCredited}</dd>
            </div>
          </dl>
          <figcaption id="topup-caption" className="mt-2 text-[13px] text-[var(--text-3)]">
            Worked example of a ₹1,000 top-up. Checkout shows the live rate.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
