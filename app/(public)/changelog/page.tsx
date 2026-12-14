import type { Metadata } from "next";
import Link from "next/link";
import { DocPageLayout } from "@/components/docs/DocPageLayout";

export const metadata: Metadata = {
  title: "Changelog — Basktre",
  description:
    "API endpoints, compatibility fixes, billing accuracy, rate limits, and reliability improvements shipped in Basktre.",
  alternates: { canonical: "/changelog" }
};

export default function ChangelogPage() {
  return (
    <DocPageLayout
      path="/changelog"
      title="Changelog"
      intro="Platform changes across the OpenAI-compatible, Anthropic-compatible, Responses, and native Basktre APIs."
    >
      <h2>2026-12-14 — OpenAI Responses API &amp; Compatibility Endpoints</h2>
      <ul>
        <li>
          Added streaming-only <code className="font-mono text-[13px]">POST /v1/responses</code> (gated by <code className="font-mono text-[13px]">responses_enabled</code>) for OpenAI SDKs and <Link href="/docs/coding-agents">Codex CLI</Link>, supporting string/item inputs, <code className="font-mono text-[13px]">instructions</code>, function, custom &amp; <code className="font-mono text-[13px]">web_search</code> tools, <code className="font-mono text-[13px]">reasoning</code> effort/summary controls, and <code className="font-mono text-[13px]">text.format</code>. Server-side state (<code className="font-mono text-[13px]">store: true</code>, <code className="font-mono text-[13px]">previous_response_id</code>, <code className="font-mono text-[13px]">item_reference</code>) and non-streaming requests return <code className="font-mono text-[13px]">400</code>.
        </li>
        <li>
          Added <code className="font-mono text-[13px]">GET /v1/models/:id</code> to retrieve a single active catalog model object (<code className="font-mono text-[13px]">404</code> when unknown/inactive).
        </li>
        <li>
          Added <code className="font-mono text-[13px]">POST /v1/messages/count_tokens</code> for pre-flight Anthropic input token estimation with zero provider call and zero wallet charge (requires <code className="font-mono text-[13px]">anthropic-version</code>).
        </li>
        <li>
          Normalized OpenAI Responses custom function tools to default <code className="font-mono text-[13px]">strict: false</code> when omitted or <code className="font-mono text-[13px]">null</code>.
        </li>
        <li>
          Updated Anthropic and DeepSeek adapters to explicitly reject <code className="font-mono text-[13px]">response_format.type: &quot;json_schema&quot;</code> with <code className="font-mono text-[13px]">400</code> instead of ignoring it silently.
        </li>
        <li>
          Forwarded <code className="font-mono text-[13px]">cache_control</code> on tool definitions to Anthropic across all APIs while cleanly stripping it for OpenAI and DeepSeek.
        </li>
        <li>
          <code className="font-mono text-[13px]">temperature</code> and <code className="font-mono text-[13px]">top_p</code> now return <code className="font-mono text-[13px]">400</code> on models that do not accept them, unless the value is the default of 1.
        </li>
        <li>
          A prompt over the model&apos;s context window now returns <code className="font-mono text-[13px]">400</code> with <code className="font-mono text-[13px]">context_length_exceeded</code> on <code className="font-mono text-[13px]">/v1/*</code>, as the providers do, so coding agents can shorten their history.
        </li>
        <li>
          Updated fallback chains so a <code className="font-mono text-[13px]">400</code> error on a fallback candidate continues to subsequent fallbacks.
        </li>
      </ul>

      <h2>2026-12-14 — Cache &amp; Web Search Pricing, Monthly Token Limits, Graceful Drain &amp; Limits</h2>
      <ul>
        <li>
          Added differentiated pricing support on <code className="font-mono text-[13px]">llm_models</code> for <code className="font-mono text-[13px]">cached_input_cost_per_1m</code>, <code className="font-mono text-[13px]">cache_write_cost_per_1m</code>, <code className="font-mono text-[13px]">cache_write_1h_cost_per_1m</code>, and <code className="font-mono text-[13px]">web_search_cost_per_1k</code> (falling back cleanly to standard rates when null), and included estimated web search calls in pre-run wallet holds.
        </li>
        <li>
          Added optional <code className="font-mono text-[13px]">workspaces.monthly_token_limit</code> enforced at request admission (<code className="font-mono text-[13px]">429 RATE_LIMIT_EXCEEDED</code>) and updated at settlement.
        </li>
        <li>
          Raised default request body limits across gateway and router from 4 MiB to <strong className="text-[var(--text)]">16 MiB</strong> (<code className="font-mono text-[13px]">16,777,216</code> bytes).
        </li>
        <li>
          Raised total request stream deadline to <strong className="text-[var(--text)]">900 seconds</strong> (15 minutes). A restart waits up to <strong className="text-[var(--text)]">25 seconds</strong> for open streams, and unbuffered streaming request body forwarding in the gateway.
        </li>
      </ul>

      <h2>2026-12 — INR Wallet Top-ups, Interrupted Stream Rules &amp; Capabilities</h2>
      <ul>
        <li>
          Added INR wallet top-ups via Cashfree (<code className="font-mono text-[13px]">₹100–₹1,00,000</code>) with a <strong className="text-[var(--text)]">4%</strong> platform fee, <strong className="text-[var(--text)]">18%</strong> GST on <code className="font-mono text-[13px]">credit + fee</code>, 2% FX spread, and optional GSTIN state validation for B2B invoices. See <Link href="/docs/billing">Billing, fee &amp; GST</Link>.
        </li>
        <li>
          Shipped deterministic <Link href="/docs/interrupted-streams">interrupted-stream settlement rules</Link>: client disconnects or 900s timeouts after first output pay input plus delivered output; provider failures, silent timeouts, server restarts, and zero-output failures are free ($0).
        </li>
        <li>
          Enforced streaming-only inference across <code className="font-mono text-[13px]">/v1/chat/completions</code>, <code className="font-mono text-[13px]">/v1/messages</code>, and <code className="font-mono text-[13px]">/v1/responses</code> (returns <code className="font-mono text-[13px]">400</code> when <code className="font-mono text-[13px]">stream</code> is omitted or <code className="font-mono text-[13px]">false</code>), plus sanitized protocol-native error envelopes.
        </li>
        <li>
          Launched <code className="font-mono text-[13px]">GET /api/v1/models/catalog</code> capability discovery, workspace fallback chains (<code className="font-mono text-[13px]">1–3</code> fallbacks per primary), multi-key ordered <Link href="/docs/byok">BYOK credentials</Link>, and <Link href="/docs/reasoning">multi-turn reasoning replay</Link>.
        </li>
      </ul>
    </DocPageLayout>
  );
}
