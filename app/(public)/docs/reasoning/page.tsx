import type { Metadata } from "next";
import Link from "next/link";
import { DocPageLayout } from "@/components/docs/DocPageLayout";

export const metadata: Metadata = {
  title: "Reasoning Controls & Multi-Turn Replay — Basktre API Docs",
  description:
    "How Basktre normalizes reasoning_effort, thinking budgets, hidden reasoning, provider encryption, and multi-turn tool replay across OpenAI, Anthropic, and DeepSeek.",
  alternates: { canonical: "/docs/reasoning" }
};

export default function ReasoningPage() {
  return (
    <DocPageLayout
      path="/docs/reasoning"
      title="Reasoning & thinking"
      intro="Control reasoning effort, hide or stream thought summaries, and safely replay encrypted or signed reasoning across multi-turn tool conversations."
    >
      <h2>Request controls by API</h2>
      <table>
        <thead>
          <tr>
            <th>Route</th>
            <th>Accepted fields</th>
            <th>Notes</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Chat (<code className="font-mono text-[13px]">/v1/chat/completions</code>) &amp; Native (<code className="font-mono text-[13px]">/api/v1/models/stream</code>)</strong></td>
            <td><code className="font-mono text-[13px]">reasoning_effort</code> or <code className="font-mono text-[13px]">{`reasoning: { effort | max_tokens, enabled, exclude }`}</code></td>
            <td>Allowed efforts: <code className="font-mono text-[13px]">none</code>, <code className="font-mono text-[13px]">minimal</code>, <code className="font-mono text-[13px]">low</code>, <code className="font-mono text-[13px]">medium</code>, <code className="font-mono text-[13px]">high</code>, <code className="font-mono text-[13px]">xhigh</code>, <code className="font-mono text-[13px]">max</code>. Cannot send both <code className="font-mono text-[13px]">effort</code> and <code className="font-mono text-[13px]">max_tokens</code> inside <code className="font-mono text-[13px]">reasoning</code>. <code className="font-mono text-[13px]">exclude: true</code> runs reasoning while suppressing reasoning output from chunks.</td>
          </tr>
          <tr>
            <td><strong>Responses (<code className="font-mono text-[13px]">/v1/responses</code>)</strong></td>
            <td><code className="font-mono text-[13px]">{`reasoning: { effort, summary }`}</code></td>
            <td><code className="font-mono text-[13px]">summary</code> accepts <code className="font-mono text-[13px]">auto</code>, <code className="font-mono text-[13px]">concise</code>, <code className="font-mono text-[13px]">detailed</code>, or <code className="font-mono text-[13px]">none</code> (which hides returned reasoning summaries).</td>
          </tr>
          <tr>
            <td><strong>Anthropic Messages (<code className="font-mono text-[13px]">/v1/messages</code>)</strong></td>
            <td><code className="font-mono text-[13px]">{`thinking: { type: "enabled" | "adaptive" | "disabled", budget_tokens, display }`}</code> and <code className="font-mono text-[13px]">{`output_config: { effort }`}</code></td>
            <td>Explicit Anthropic <code className="font-mono text-[13px]">thinking</code> is forwarded to Claude (and adapted to adaptive/enabled depending on model generation) or translated when targeting non-Anthropic models.</td>
          </tr>
        </tbody>
      </table>

      <h2>How each provider handles reasoning</h2>
      <ul>
        <li>
          <strong>OpenAI:</strong> uses the Responses adapter upstream with <code className="font-mono text-[13px]">store: false</code>,{" "}
          <code className="font-mono text-[13px]">include: [&quot;reasoning.encrypted_content&quot;]</code>, and <code className="font-mono text-[13px]">summary: &quot;auto&quot;</code> on reasoning models.
        </li>
        <li>
          <strong>Anthropic:</strong> manual Claude models map <code className="font-mono text-[13px]">reasoning_effort</code> to a capped <code className="font-mono text-[13px]">budget_tokens</code> (or skip manual thinking if forced tool choice prevents it); adaptive Claude models (e.g., Sonnet 4.6 / Opus 4.7) map to <code className="font-mono text-[13px]">thinking.type: &quot;adaptive&quot;</code> + <code className="font-mono text-[13px]">output_config.effort</code>.
        </li>
        <li>
          <strong>DeepSeek:</strong> maps effort levels onto DeepSeek&apos;s <code className="font-mono text-[13px]">none</code>, <code className="font-mono text-[13px]">low</code> (<code className="font-mono text-[13px]">minimal</code>/<code className="font-mono text-[13px]">low</code>), <code className="font-mono text-[13px]">high</code> (<code className="font-mono text-[13px]">medium</code>/<code className="font-mono text-[13px]">high</code>/<code className="font-mono text-[13px]">xhigh</code>), and <code className="font-mono text-[13px]">max</code>.
        </li>
      </ul>

      <h2>Streaming &amp; multi-turn tool replay</h2>
      <p>
        On Chat and Native streams, reasoning arrives in <code className="font-mono text-[13px]">reasoning_content</code> and <code className="font-mono text-[13px]">reasoning_details[]</code> (<code className="font-mono text-[13px]">reasoning.text</code>, <code className="font-mono text-[13px]">reasoning.summary</code>, and <code className="font-mono text-[13px]">reasoning.encrypted</code>). Send those details back on the assistant turn when replaying tool calls:
      </p>
      <ul>
        <li><strong>Anthropic format (<code className="font-mono text-[13px]">anthropic-claude-v1</code>):</strong> preserves signatures and <code className="font-mono text-[13px]">redacted_thinking</code> blocks.</li>
        <li><strong>OpenAI format (<code className="font-mono text-[13px]">openai-responses-v1</code>):</strong> preserves <code className="font-mono text-[13px]">reasoning.encrypted</code> items.</li>
        <li><strong>DeepSeek format (<code className="font-mono text-[13px]">deepseek-v1</code>):</strong> preserves <code className="font-mono text-[13px]">reasoning_content</code> across tool calls.</li>
        <li><strong>Cross-provider safety:</strong> adapters automatically drop reasoning signatures or encrypted payloads that belong to a different provider format so switching models or triggering a fallback never causes an upstream replay error.</li>
      </ul>
      <p>
        Tip: models that think silently before emitting text share the <strong>120-second</strong> first-event deadline (hidden reasoning without visible tokens counts as silent until output begins). Check exact supported efforts, budgets, and defaults per model on <code className="font-mono text-[13px]">GET /api/v1/models/catalog</code> or read <Link href="/docs/fallback">Fallback rules</Link>.
      </p>
    </DocPageLayout>
  );
}
