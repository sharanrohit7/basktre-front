import type { Metadata } from "next";
import Link from "next/link";
import { DocPageLayout } from "@/components/docs/DocPageLayout";

export const metadata: Metadata = {
  title: "Rate Limits & Capacity — Basktre API Docs",
  description:
    "How Basktre enforces gateway IP limits, workspace per-minute request limits, concurrent open streams, instance prompt memory, and monthly token limits.",
  alternates: { canonical: "/docs/rate-limits" }
};

export default function RateLimitsPage() {
  return (
    <DocPageLayout
      path="/docs/rate-limits"
      title="Rate limits & capacity"
      intro="Basktre applies protection at both the API gateway and router levels before dispatching requests to upstream model providers."
    >
      <h2>Summary of enforced limits</h2>
      <table>
        <thead>
          <tr>
            <th>Layer</th>
            <th>Default</th>
            <th>HTTP status &amp; headers</th>
            <th>Notes</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Gateway per-IP limit</strong></td>
            <td>Configured QPS &amp; burst (example default: 100 req/s, burst 100)</td>
            <td><code className="font-mono text-[13px]">429</code> + <code className="font-mono text-[13px]">Retry-After</code></td>
            <td>Token bucket per client IP resolved from trusted proxies (<code className="font-mono text-[13px]">X-Real-IP</code>).</td>
          </tr>
          <tr>
            <td><strong>Workspace requests / min</strong></td>
            <td><code className="font-mono text-[13px]">300</code> req/min per workspace</td>
            <td><code className="font-mono text-[13px]">429</code> + <code className="font-mono text-[13px]">Retry-After</code></td>
            <td>Stored on <code className="font-mono text-[13px]">workspaces.rate_limit_per_min</code>; tracked in Redis UTC minute buckets (1,000 ms Redis timeout; fails open if Redis is unavailable).</td>
          </tr>
          <tr>
            <td><strong>Workspace open streams</strong></td>
            <td><code className="font-mono text-[13px]">50</code> concurrent streams per instance</td>
            <td><code className="font-mono text-[13px]">429</code> + <code className="font-mono text-[13px]">Retry-After: 5</code></td>
            <td>Bounded per workspace on inference routes (<code className="font-mono text-[13px]">POST /v1/chat/completions</code>, <code className="font-mono text-[13px]">/v1/messages</code>, <code className="font-mono text-[13px]">/v1/responses</code>, <code className="font-mono text-[13px]">/api/v1/models/stream</code>).</td>
          </tr>
          <tr>
            <td><strong>Instance open streams</strong></td>
            <td><code className="font-mono text-[13px]">2,000</code> concurrent streams</td>
            <td><code className="font-mono text-[13px]">503</code> + <code className="font-mono text-[13px]">Retry-After: 5</code></td>
            <td>Returns <code className="font-mono text-[13px]">&quot;The service is at capacity. Try again shortly.&quot;</code> across all protocols.</td>
          </tr>
          <tr>
            <td><strong>Instance prompt memory</strong></td>
            <td><code className="font-mono text-[13px]">256 MiB</code> in-flight</td>
            <td><code className="font-mono text-[13px]">503</code> + <code className="font-mono text-[13px]">Retry-After: 5</code></td>
            <td>Releases each request&apos;s prompt byte reservation once the provider starts streaming (or on early error).</td>
          </tr>
          <tr>
            <td><strong>Workspace monthly tokens</strong></td>
            <td>Unlimited (<code className="font-mono text-[13px]">null</code> by default)</td>
            <td><code className="font-mono text-[13px]">429 RATE_LIMIT_EXCEEDED</code></td>
            <td>Optional workspace cap (<code className="font-mono text-[13px]">workspaces.monthly_token_limit</code>) over total billable tokens for the current UTC calendar month.</td>
          </tr>
        </tbody>
      </table>

      <h2>Error response format</h2>
      <p>
        Both the gateway and the router format <code className="font-mono text-[13px]">429</code> and{" "}
        <code className="font-mono text-[13px]">503</code> rejections in the protocol envelope of the route you called:
      </p>
      <ul>
        <li>
          <strong>OpenAI &amp; Responses (<code className="font-mono text-[13px]">/v1/chat/completions</code>, <code className="font-mono text-[13px]">/v1/responses</code>, <code className="font-mono text-[13px]">/v1/models*</code>):</strong>{" "}
          <code className="font-mono text-[13px]">{`{"error":{"type":"rate_limit_error","message":"...","param":null,"code":"RATE_LIMIT_EXCEEDED"}}`}</code>
        </li>
        <li>
          <strong>Anthropic (<code className="font-mono text-[13px]">/v1/messages*</code>):</strong>{" "}
          <code className="font-mono text-[13px]">{`{"type":"error","error":{"type":"rate_limit_error","message":"..."},"request_id":"..."}`}</code>
        </li>
        <li>
          <strong>Native (<code className="font-mono text-[13px]">/api/v1/*</code>):</strong>{" "}
          <code className="font-mono text-[13px]">{`{"success":false,"error":{"code":"RATE_LIMIT_EXCEEDED","message":"..."},"request_id":"..."}`}</code>
        </li>
      </ul>

      <h2>Monthly token limit details</h2>
      <p>
        When a workspace sets a <code className="font-mono text-[13px]">monthly_token_limit</code>, Basktre checks the Redis counter{" "}
        <code className="font-mono text-[13px]">monthly_tokens:ws:&lt;id&gt;:&lt;YYYY-MM&gt;</code> at request admission and increments it at settlement with each request&apos;s billable input + output tokens. Keys expire automatically at the start of the next UTC month. The limit must be a positive number; <code className="font-mono text-[13px]">null</code> removes it. Like RPM limits, Redis errors fail open so a cache hiccup never blocks production traffic.
      </p>

      <h2>Handling upstream 429s &amp; retries</h2>
      <p>
        Upstream model providers also enforce their own RPM/TPM limits. When a primary provider key returns <code className="font-mono text-[13px]">429</code> before the first output chunk, Basktre retries your remaining credentials (managed or BYOK keys, up to 8 attempts in total) and then your{" "}
        <Link href="/docs/fallback">workspace fallback chain</Link> automatically before returning <code className="font-mono text-[13px]">429 RATE_LIMIT_EXCEEDED</code> to your client.
      </p>

      <h2>Request size &amp; stream timeouts</h2>
      <ul>
        <li><strong>Request body limit:</strong> 16 MiB (<code className="font-mono text-[13px]">16,777,216</code> bytes; returns <code className="font-mono text-[13px]">413 REQUEST_TOO_LARGE</code>).</li>
        <li><strong>First visible event timeout:</strong> 120 seconds (60 seconds on non-final fallback attempts). A model that is still sending hidden reasoning is not cut off; the idle timeout applies instead.</li>
        <li><strong>Idle timeout between events:</strong> 60 seconds, with 15-second SSE keepalive comments after output begins.</li>
        <li><strong>Total request deadline:</strong> 900 seconds (15 minutes).</li>
      </ul>
    </DocPageLayout>
  );
}
