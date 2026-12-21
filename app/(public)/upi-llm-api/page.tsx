import type { Metadata } from "next";
import Link from "next/link";
import { SeoPage } from "@/components/seo/SeoPage";
import { TOPUP_EXAMPLE as X } from "@/lib/facts";

export const metadata: Metadata = {
  title: "LLM API with UPI Payments: GPT, Claude & DeepSeek in INR",
  description:
    "Pay for OpenAI, Anthropic and DeepSeek API usage in rupees over UPI. USD wallet, zero token markup, every fee shown up front, GST invoices on request.",
  alternates: { canonical: "/upi-llm-api" }
};

const faqs = [
  {
    question: "What are the minimum and maximum top-ups?",
    answer: "Between ₹100 and ₹1,00,000 of wallet credit per top-up, in whole rupees. The fee and GST are added on top of that amount."
  },
  {
    question: "Can I see the exact amount before I pay?",
    answer:
      "Yes. The Add funds screen shows the credit, the 4% platform fee, GST, the total in rupees, and the dollars you will receive at the current rate, before you pay."
  },
  {
    question: "Does Basktre store my prompts?",
    answer: "No. Prompt and response bodies are never stored. Basktre keeps token counts, cost and timing for billing."
  }
];

export default function Page() {
  return (
    <SeoPage
      path="/upi-llm-api"
      title="Pay for GPT, Claude and DeepSeek APIs with UPI"
      intro="Basktre lets you pay for OpenAI, Anthropic and DeepSeek API usage in rupees over UPI. You top up a USD wallet through Cashfree, then spend it at each model's listed dollar price with zero token markup. Every top-up shows the 4% fee, 18% GST and 2% FX spread before you pay."
      faqs={faqs}
      updated="2026-12-21"
    >
      <h2>How does a UPI top-up work?</h2>
      <p className="answer">
        Sign in, open Wallet in the dashboard and choose Add funds. Enter the rupee amount, your GST state and, if you
        have one, your GSTIN. Pay through Cashfree with any UPI app. The credit is converted to US dollars and added to
        your wallet, and one Basktre key then works with every live model.
      </p>
      <ol>
        <li>Create an account. Eligible new accounts start with $1 of free credit.</li>
        <li>Open <strong>Wallet → Add funds</strong> and enter between ₹100 and ₹1,00,000.</li>
        <li>Check the quote: credit, 4% fee, GST and the dollars you will receive.</li>
        <li>Pay with UPI through Cashfree.</li>
        <li>Create an API key and call any model at <code>https://api.basktre.in/v1</code> or <code>https://api.basktre.in</code>.</li>
      </ol>

      <h2>What does a ₹1,000 top-up cost?</h2>
      <p className="answer">
        At an exchange rate of {X.rate} per dollar, ₹1,000 of credit costs {X.total}: the credit, a 4% platform fee of{" "}
        {X.fee}, and 18% GST of {X.gst} on credit plus fee. The credit converts at {X.effectiveRate} per dollar, the
        rate plus a 2% spread, so about {X.usdCredited} lands in your wallet.
      </p>
      <div className="table-wrap">
        <table>
          <thead><tr><th>Line</th><th>How it is worked out</th><th>Amount</th></tr></thead>
          <tbody>
            <tr><td>Wallet credit</td><td>The amount you choose</td><td>{X.credit}</td></tr>
            <tr><td>Platform fee</td><td>4% of the credit</td><td>{X.fee}</td></tr>
            <tr><td>GST</td><td>18% of {X.taxable} (credit + fee)</td><td>{X.gst}</td></tr>
            <tr><td><strong>You pay</strong></td><td>Credit + fee + GST</td><td><strong>{X.total}</strong></td></tr>
            <tr><td>Conversion rate</td><td>{X.rate} + 2% FX spread</td><td>{X.effectiveRate} / USD</td></tr>
            <tr><td><strong>Added to wallet</strong></td><td>₹1,000 ÷ {X.effectiveRate}</td><td><strong>{X.usdCredited}</strong></td></tr>
          </tbody>
        </table>
      </div>
      <p>The live rate is shown at checkout. The full calculation is in <Link href="/docs/billing">Billing, fee and GST</Link>.</p>

      <h2>Is there per-token pricing in rupees?</h2>
      <p className="answer">
        No. Model prices stay in US dollars per million tokens, exactly as the <Link href="/llm-api-pricing">model catalog</Link>{" "}
        shows them. Your rupee top-up becomes dollars once, at checkout, and usage is deducted from the dollar balance.
        Everyone sees the same model prices, and tiny per-token amounts are never rounded to the nearest paisa.
      </p>

      <h2>Can I get a GST invoice?</h2>
      <p className="answer">
        Yes, on request. Add your GSTIN and state at checkout, so the top-up is billed as CGST and SGST or as IGST.
        Then email tech@basktre.in with the payment reference and we will issue the GST invoice by hand. Invoices are
        not generated automatically yet, so allow a little time.
      </p>

      <h2>Do I need to top up at all?</h2>
      <p className="answer">
        Not if you bring your own keys. A BYOK workspace uses your OpenAI, Anthropic or DeepSeek key, and Basktre
        charges $0 with no monthly call cap. A top-up only pays for managed usage on Basktre&apos;s keys. New accounts
        also get $1 of free credit to try managed models first.
      </p>
      <p>
        Card declined on a provider&apos;s own billing page? See <Link href="/card-declined-fix">how to fix a declined card</Link>.
      </p>
    </SeoPage>
  );
}
