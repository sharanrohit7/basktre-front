import type { Metadata } from "next";
import Link from "next/link";
import { DocPageLayout } from "@/components/docs/DocPageLayout";

export const metadata: Metadata = {
  title: "Prompt & Tool Caching — Basktre API Docs",
  description:
    "How Anthropic cache_control breakpoints work across /v1/messages, /v1/chat/completions, /v1/responses, and /api/v1/models/stream, plus cache usage reporting and billing.",
  alternates: { canonical: "/docs/caching" }
};

export default function CachingPage() {
  return (
    <DocPageLayout
      path="/docs/caching"
      title="Prompt caching"
      intro="Pass Anthropic cache_control breakpoints on system instructions, messages, and tool definitions to reduce cost and time-to-first-token on long stable prefixes."
    >
      <h2>Where <code className="font-mono text-[13px]">cache_control</code> is accepted</h2>
      <ul>
        <li>
          <strong>Anthropic Messages (<code className="font-mono text-[13px]">/v1/messages</code>):</strong> forwards <code className="font-mono text-[13px]">cache_control</code> on <code className="font-mono text-[13px]">system</code> blocks, message <code className="font-mono text-[13px]">text</code> blocks, <code className="font-mono text-[13px]">tool_use</code> blocks, <code className="font-mono text-[13px]">tool_result</code> blocks, and tool definitions (<code className="font-mono text-[13px]">tools[]</code>).
        </li>
        <li>
          <strong>OpenAI Chat Completions, Responses &amp; Native (<code className="font-mono text-[13px]">/v1/chat/completions</code>, <code className="font-mono text-[13px]">/v1/responses</code>, <code className="font-mono text-[13px]">/api/v1/models/stream</code>):</strong> accepted on message text parts and tool definitions (<code className="font-mono text-[13px]">tools[]</code>), and forwarded when routing to an Anthropic model.
        </li>
        <li>
          <strong>OpenAI &amp; DeepSeek models:</strong> validated <code className="font-mono text-[13px]">cache_control</code> hints are cleanly stripped from request payloads sent to OpenAI and DeepSeek so cross-provider calls and fallbacks never fail on unknown fields. (OpenAI and DeepSeek perform automatic prefix caching on their side and still report cache reads in usage.)
        </li>
      </ul>

      <h2>Supported values &amp; provider constraints</h2>
      <pre>{`{
  "type": "text",
  "text": "<long stable prompt or documentation>",
  "cache_control": { "type": "ephemeral", "ttl": "5m" }
}`}</pre>
      <ul>
        <li><strong>Type &amp; TTL:</strong> <code className="font-mono text-[13px]">{`{"type": "ephemeral"}`}</code> (5-minute default) or optional <code className="font-mono text-[13px]">&quot;ttl&quot;: &quot;5m&quot; | &quot;1h&quot;</code>. Tool definitions support the same <code className="font-mono text-[13px]">cache_control</code> field on the tool object.</li>
        <li><strong>Malformed hints:</strong> ignored rather than breaking the request.</li>
        <li><strong>Breakpoint limit:</strong> Anthropic allows up to <strong>4</strong> cache breakpoints per request (sending more than 4 produces an upstream <code className="font-mono text-[13px]">400</code>).</li>
        <li><strong>Minimum prefix length:</strong> Anthropic requires a model-dependent minimum prefix (for example, 4,096 tokens on Claude Haiku 4.5); shorter prompts execute normally without writing a cache entry.</li>
      </ul>

      <h2>Usage reporting</h2>
      <table>
        <thead>
          <tr>
            <th>Endpoint</th>
            <th>Total input tokens</th>
            <th>Cache reads</th>
            <th>Cache writes</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Anthropic Messages (<code className="font-mono text-[13px]">/v1/messages</code>)</strong></td>
            <td>Uncached <code className="font-mono text-[13px]">input_tokens</code></td>
            <td><code className="font-mono text-[13px]">cache_read_input_tokens</code></td>
            <td><code className="font-mono text-[13px]">cache_creation_input_tokens</code></td>
          </tr>
          <tr>
            <td><strong>Chat / Responses / Native</strong></td>
            <td><code className="font-mono text-[13px]">prompt_tokens</code> (or <code className="font-mono text-[13px]">input_tokens</code> on Responses) <strong>already includes</strong> cached tokens</td>
            <td><code className="font-mono text-[13px]">prompt_tokens_details.cached_tokens</code> (Chat/Native) or <code className="font-mono text-[13px]">input_tokens_details.cached_tokens</code> (Responses)</td>
            <td><code className="font-mono text-[13px]">prompt_tokens_details.cache_write_tokens</code> (Native when reported)</td>
          </tr>
        </tbody>
      </table>
      <p>
        Consistent normalization example: 100 total input tokens with 80 cache reads reports <code className="font-mono text-[13px]">20</code> uncached <code className="font-mono text-[13px]">input_tokens</code> + <code className="font-mono text-[13px]">80 cache_read_input_tokens</code> on Messages, and <code className="font-mono text-[13px]">100</code> total prompt/input tokens with <code className="font-mono text-[13px]">80</code> cached tokens on Chat/Responses/Native.
      </p>

      <h2>Cache billing</h2>
      <p>
        In managed workspaces, settlement separates uncached input tokens from <code className="font-mono text-[13px]">cache_read_tokens</code> and <code className="font-mono text-[13px]">cache_write_tokens</code> using the model&apos;s <code className="font-mono text-[13px]">cached_input_cost_per_1m</code> and <code className="font-mono text-[13px]">cache_write_cost_per_1m</code> rates (falling back cleanly to <code className="font-mono text-[13px]">input_cost_per_1m</code> if a model does not publish separate cache rates). One-hour writes can have their own rate, <code className="font-mono text-[13px]">cache_write_1h_cost_per_1m</code>. See <Link href="/docs/billing">Billing, platform fee &amp; GST</Link>.
      </p>
    </DocPageLayout>
  );
}
