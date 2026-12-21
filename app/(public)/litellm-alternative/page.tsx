import type { Metadata } from "next";
import Link from "next/link";
import { SeoPage } from "@/components/seo/SeoPage";

export const metadata: Metadata = {
  title: "LiteLLM Alternative: Hosted, $0 BYOK, No Proxy",
  description:
    "Basktre vs a self-hosted LiteLLM proxy: hosting, providers, BYOK cost, logging, UPI payments and how to migrate. LiteLLM details checked 21 Dec 2026.",
  alternates: { canonical: "/litellm-alternative" }
};

const faqs = [
  {
    question: "Is Basktre open source like LiteLLM?",
    answer:
      "No. Basktre is a hosted service. LiteLLM's code is MIT-licensed outside its enterprise directory, so you can read, change and self-host it."
  },
  {
    question: "Can I keep LiteLLM and use Basktre as one of its providers?",
    answer:
      "Basktre exposes a standard OpenAI-compatible streaming endpoint at https://api.basktre.in/v1, so any client that can call such an endpoint with streaming on can reach it. We have not tested LiteLLM as a client."
  }
];

export default function Page() {
  return (
    <SeoPage
      path="/litellm-alternative"
      title="A hosted alternative to running LiteLLM"
      intro="LiteLLM is an open-source proxy you deploy yourself, with support for 100+ providers. Basktre is a hosted gateway for OpenAI, Anthropic and DeepSeek that you do not run: $0 for your own keys, UPI top-ups for managed credit, and no prompt storage. Choose by whether you want to operate a proxy."
      faqs={faqs}
      updated="2026-12-21"
    >
      <h2>Basktre vs LiteLLM at a glance</h2>
      <p className="answer">
        The core difference is who runs the gateway. With LiteLLM you deploy, secure, upgrade and monitor the proxy and
        its database yourself, and you can reach far more providers. With Basktre there is nothing to deploy, but you
        get three providers and streaming-only endpoints. LiteLLM details were checked on 21 December 2026.
      </p>
      <div className="table-wrap">
        <table>
          <thead><tr><th>What matters</th><th>Basktre</th><th>LiteLLM proxy</th></tr></thead>
          <tbody>
            <tr><td>Hosting</td><td>Hosted. Nothing to deploy.</td><td>Self-hosted server (<a href="https://docs.litellm.ai/docs/simple_proxy" rel="nofollow">docs</a>); hosted and enterprise tiers also listed</td></tr>
            <tr><td>Licence</td><td>Proprietary service</td><td>MIT, except the enterprise directory (<a href="https://github.com/BerriAI/litellm/blob/main/LICENSE" rel="nofollow">licence</a>)</td></tr>
            <tr><td>Providers</td><td>OpenAI, Anthropic, DeepSeek</td><td>100+ providers (<a href="https://docs.litellm.ai/docs/" rel="nofollow">docs</a>)</td></tr>
            <tr><td>Cost with your own keys</td><td>$0, no monthly call cap</td><td>Free software; you pay for the servers and database you run</td></tr>
            <tr><td>Managed credit</td><td>USD wallet, INR top-ups over UPI, 4% fee + GST + 2% FX spread</td><td>Not applicable; you pay providers directly</td></tr>
            <tr><td>Endpoints</td><td>OpenAI-compatible <code>/v1</code> and Anthropic-compatible Messages, streaming-only</td><td>OpenAI-compatible endpoint for all providers</td></tr>
            <tr><td>Prompt storage</td><td>Never stores prompt or response bodies</td><td>Depends on your configuration and logging callbacks</td></tr>
            <tr><td>Coding agents</td><td>Setup guides for Claude Code, Codex CLI, OpenCode, Aider, Cline CLI and DeepSeek Harness</td><td>Depends on your setup</td></tr>
          </tbody>
        </table>
      </div>

      <h2>When should I run LiteLLM instead?</h2>
      <p className="answer">
        Run LiteLLM if you need providers beyond OpenAI, Anthropic and DeepSeek, must keep all traffic inside your own
        network, or want to change the gateway&apos;s code and routing logic yourself. It is also the right pick if
        your applications rely on non-streaming responses, which Basktre does not support.
      </p>

      <h2>When is Basktre simpler?</h2>
      <p className="answer">
        Basktre is simpler when you would rather not run infrastructure. There is no proxy, database or upgrade cycle
        to own. Claude Code, Codex CLI and other agents have setup guides, Claude Code gets an Anthropic-compatible
        endpoint, and you can pay in rupees over UPI or bring your own keys for $0.
      </p>

      <h2>How do I migrate from a LiteLLM proxy?</h2>
      <p className="answer">
        Swap your proxy URL for <code>https://api.basktre.in/v1</code> and your proxy key for a Basktre key. Map each
        model alias in your LiteLLM config to a Basktre catalog tag. Add provider keys to a BYOK workspace, recreate
        fallbacks in workspace settings, and make sure every request sets <code>stream: true</code>.
      </p>
      <pre>{`# Before: LiteLLM proxy
OPENAI_BASE_URL=http://litellm.internal:4000
OPENAI_API_KEY=sk-litellm-...

# After: Basktre
OPENAI_BASE_URL=https://api.basktre.in/v1
OPENAI_API_KEY=sk-YOUR_BASKTRE_KEY`}</pre>
      <p>
        See the <Link href="/byok-llm-gateway">BYOK gateway</Link> for key failover and limits, or the{" "}
        <Link href="/openrouter-alternative">OpenRouter comparison</Link> if you are weighing hosted options.
      </p>
    </SeoPage>
  );
}
