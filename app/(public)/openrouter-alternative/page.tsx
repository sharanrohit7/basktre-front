import type { Metadata } from "next";
import Link from "next/link";
import { SeoPage } from "@/components/seo/SeoPage";

export const metadata: Metadata = {
  title: "OpenRouter Alternative: $0 BYOK, UPI, No Logs",
  description:
    "Basktre vs OpenRouter, checked 21 Dec 2026: credit fees, BYOK pricing, UPI and INR payments, streaming endpoints, logging and model coverage.",
  alternates: { canonical: "/openrouter-alternative" }
};

const CHECKED = "21 December 2026";

const faqs = [
  {
    question: "Is Basktre cheaper than OpenRouter?",
    answer:
      "It depends on how you pay. With your own keys, Basktre charges $0 at any volume. On managed credit, Basktre adds a 4% platform fee to top-ups (plus 18% GST and a 2% FX spread on INR payments), against OpenRouter's 5.5% card fee. Compare your own monthly spend."
  },
  {
    question: "Can I pay for Basktre in rupees?",
    answer:
      "Yes. Top-ups are paid in INR through Cashfree, and UPI works. The wallet holds US dollars and models are billed in dollars. OpenRouter's FAQ lists cards, AliPay in some countries, and USDC, with no UPI."
  },
  {
    question: "Does Basktre support non-streaming requests?",
    answer:
      "No. Basktre is streaming-only, and a request without stream: true gets HTTP 400. Coding agents and chat UIs stream anyway. If you need blocking, non-streaming calls, OpenRouter supports them."
  }
];

export default function Page() {
  return (
    <SeoPage
      path="/openrouter-alternative"
      title="An OpenRouter alternative for coding agents"
      intro="Basktre is a smaller, streaming-only gateway for OpenAI, Anthropic and DeepSeek models. Pick it over OpenRouter if you want $0 BYOK at any volume, INR top-ups over UPI, and a gateway that never stores prompts. Pick OpenRouter if you need hundreds of models or non-streaming calls."
      faqs={faqs}
      updated="2026-12-21"
    >
      <h2>Basktre vs OpenRouter at a glance</h2>
      <p className="answer">
        The biggest differences are BYOK pricing, how you pay, and scope. Basktre charges nothing for your own keys and
        takes UPI. OpenRouter has a far larger catalog and supports non-streaming requests. OpenRouter details were
        checked against its official pages on {CHECKED}; they can change, so follow the links before you migrate.
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>What matters</th><th>Basktre</th><th>OpenRouter</th></tr>
          </thead>
          <tbody>
            <tr>
              <td>BYOK fee</td>
              <td>$0 at any volume. No monthly call cap; 300 requests/min and 50 streams per workspace.</td>
              <td>Free for the first $25,000 a month of list-price usage, then 5% (<a href="https://openrouter.ai/docs/guides/overview/auth/byok" rel="nofollow">BYOK docs</a>)</td>
            </tr>
            <tr>
              <td>Credit fee</td>
              <td>4% platform fee on top-ups. INR payments add 18% GST and a 2% FX spread. Zero token markup.</td>
              <td>5.5% on card purchases ($0.80 minimum), 5% on crypto (<a href="https://openrouter.ai/docs/faq" rel="nofollow">FAQ</a>)</td>
            </tr>
            <tr>
              <td>Payment methods</td>
              <td>INR through Cashfree, with UPI live. GST invoices on request.</td>
              <td>Cards, AliPay in some countries, USDC. No UPI listed (<a href="https://openrouter.ai/docs/faq" rel="nofollow">FAQ</a>)</td>
            </tr>
            <tr>
              <td>Models</td>
              <td>OpenAI, Anthropic and DeepSeek. See the <Link href="/llm-api-pricing">live catalog</Link>.</td>
              <td>700+ models (<a href="https://openrouter.ai/pricing" rel="nofollow">pricing page</a>)</td>
            </tr>
            <tr>
              <td>Endpoints</td>
              <td>OpenAI-compatible at <code>https://api.basktre.in/v1</code>, Anthropic-compatible at <code>https://api.basktre.in</code></td>
              <td>OpenAI-style <code>/chat/completions</code>, <code>/responses</code> and <code>/completions</code></td>
            </tr>
            <tr>
              <td>Streaming</td>
              <td>Streaming-only. <code>stream: true</code> is required.</td>
              <td>Streaming is opt-in. Non-streaming is supported.</td>
            </tr>
            <tr>
              <td>Prompt logging</td>
              <td>Never stores prompt or response bodies</td>
              <td>Not logged by default; you can opt in for a discount (<a href="https://openrouter.ai/docs/faq" rel="nofollow">FAQ</a>)</td>
            </tr>
            <tr>
              <td>Failover</td>
              <td>Up to 3 fallback models per model, plus up to 3 BYOK keys per provider</td>
              <td>Provider and model routing; see its routing docs</td>
            </tr>
            <tr>
              <td>Free credit</td>
              <td>$1 for eligible new accounts, no card</td>
              <td>A set of free models on its Free plan</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2>When is Basktre the better choice?</h2>
      <p className="answer">
        Basktre fits developers who run coding agents like Claude Code or Codex CLI on GPT, Claude and DeepSeek. It
        suits you if you want to bring your own keys without a usage fee, pay in rupees over UPI, or need a gateway
        that stores no prompt text. It also serves an Anthropic-compatible Messages endpoint for Claude Code.
      </p>

      <h2>When is OpenRouter the better choice?</h2>
      <p className="answer">
        Choose OpenRouter if you need models beyond OpenAI, Anthropic and DeepSeek, or multimodal models. It is also
        the better fit if your code needs blocking, non-streaming responses, or if you pay by card or crypto and need
        hundreds of models behind one key. Basktre deliberately covers less.
      </p>

      <h2>How do I move from OpenRouter to Basktre?</h2>
      <p className="answer">
        Create a Basktre key, change your SDK base URL to <code>https://api.basktre.in/v1</code>, and map OpenRouter
        model names like <code>anthropic/claude-sonnet-4.6</code> to Basktre tags like <code>claude-sonnet-4-6</code>.
        Make sure every call sets <code>stream: true</code>. Then test tools and structured output on each model you use.
      </p>
      <pre>{`from openai import OpenAI

client = OpenAI(base_url="https://api.basktre.in/v1", api_key="sk-YOUR_BASKTRE_KEY")

stream = client.chat.completions.create(
    model="claude-sonnet-4-6",   # was "anthropic/claude-sonnet-4.6"
    messages=[{"role": "user", "content": "Hello"}],
    stream=True,
)`}</pre>
      <p>
        For coding agents, follow the <Link href="/guides">agent guides</Link>. For your own keys, see the{" "}
        <Link href="/byok-llm-gateway">BYOK gateway</Link> page.
      </p>
    </SeoPage>
  );
}
