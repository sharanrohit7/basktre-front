import type { Metadata } from "next";
import Link from "next/link";
import { SeoPage } from "@/components/seo/SeoPage";

export const metadata: Metadata = {
  title: "BYOK LLM Gateway: Use Your Own OpenAI & Anthropic Keys for $0",
  description:
    "Route your own OpenAI, Anthropic and DeepSeek keys through one streaming endpoint for $0: key failover, fallback chains, prompt caching, no prompt logging.",
  alternates: { canonical: "/byok-llm-gateway" }
};

const faqs = [
  {
    question: "How does Basktre make money if BYOK is free?",
    answer: "From the 4% platform fee on managed wallet top-ups. BYOK is free so you can run your own keys through the same endpoint and tooling."
  },
  {
    question: "Can I mix BYOK and managed models?",
    answer:
      "Use separate workspaces. A BYOK workspace calls only providers you have added keys for; a managed workspace uses Basktre's keys and your wallet. Each workspace has its own gateway keys."
  },
  {
    question: "Does model auto work in BYOK workspaces?",
    answer: "No. auto is available in managed workspaces only. In a BYOK workspace, name a catalog model such as claude-sonnet-4-6."
  }
];

export default function Page() {
  return (
    <SeoPage
      path="/byok-llm-gateway"
      title="A BYOK LLM gateway that costs $0"
      intro="Basktre's BYOK workspaces route your own OpenAI, Anthropic and DeepSeek keys through one streaming endpoint for $0. There is no per-token fee and no monthly call cap. You get fallback chains, failover across up to three keys per provider, prompt caching, usage by key, and no prompt logging."
      faqs={faqs}
      updated="2026-12-21"
    >
      <h2>What does BYOK cost on Basktre?</h2>
      <p className="answer">
        Nothing. Your provider bills you directly for tokens, and Basktre charges $0: no per-token fee, no wallet hold
        and no monthly call cap. Each BYOK workspace can send 300 requests per minute and hold 50 streams open at once.
        You never need to top up a wallet to use it.
      </p>
      <div className="table-wrap">
        <table>
          <thead><tr><th></th><th>Managed workspace</th><th>BYOK workspace</th></tr></thead>
          <tbody>
            <tr><td>Provider keys</td><td>Basktre&apos;s</td><td>Yours, encrypted with AES-256</td></tr>
            <tr><td>Basktre charge</td><td>Listed token prices from a USD wallet</td><td><strong>$0</strong></td></tr>
            <tr><td>Monthly call cap</td><td>Limited by wallet balance</td><td>None</td></tr>
            <tr><td>Rate limits</td><td>300 req/min, 50 streams</td><td>300 req/min, 50 streams</td></tr>
            <tr><td><code>model: &quot;auto&quot;</code></td><td>Yes</td><td>No, name a model</td></tr>
            <tr><td>Fallbacks, caching, tools</td><td>Yes</td><td>Yes</td></tr>
          </tbody>
        </table>
      </div>

      <h2>How does key failover work?</h2>
      <p className="answer">
        Add up to three active keys per provider and put them in priority order. If key one gets a rate limit, an auth
        error or a server error before the stream starts, Basktre retries the same request on key two, then key three.
        Only after that does it move to your fallback models.
      </p>
      <p>
        Once a model has started streaming, Basktre does not switch keys or models, so a reply is never stitched
        together from two sources. See <Link href="/docs/fallback">Fallback</Link> for the exact rules.
      </p>

      <h2>Which features work with BYOK?</h2>
      <p className="answer">
        Everything except <code>auto</code>. Tool calling, parallel tool calls, structured output, reasoning controls,
        web search, Anthropic prompt caching, fallback chains and per-key usage analytics all work with your own keys.
        Requests use the same OpenAI-compatible and Anthropic-compatible streaming endpoints as managed workspaces.
      </p>

      <h2>How are my provider keys stored?</h2>
      <p className="answer">
        Provider keys are encrypted with AES-256 on the server before they are stored. The dashboard only ever shows a
        short suffix and your label. Your apps never send provider keys to Basktre at request time: they authenticate
        with a Basktre gateway key, and provider keys stay out of logs.
      </p>

      <h2>How do I set up a BYOK workspace?</h2>
      <p className="answer">
        Create a workspace and choose BYOK. Add your OpenAI, Anthropic or DeepSeek keys under Provider keys and order
        them. Create a gateway key under API keys, then point your SDK or coding agent at Basktre with that key and a
        model tag. The whole setup takes a few minutes.
      </p>
      <pre>{`export OPENAI_API_BASE="https://api.basktre.in/v1"
export OPENAI_API_KEY="sk-YOUR_BASKTRE_GATEWAY_KEY"   # not your OpenAI key
aider --model openai/gpt-5.2 --no-auto-commits`}</pre>
      <p>
        Agent-specific steps are in the <Link href="/guides">coding agent guides</Link>. The API side is in the{" "}
        <Link href="/docs/byok">BYOK docs</Link>.
      </p>
    </SeoPage>
  );
}
