import type { Metadata } from "next";
import Link from "next/link";
import { DocPageLayout } from "@/components/docs/DocPageLayout";

export const metadata: Metadata = {
  title: "Rate Limits & Capacity — Basktre API Docs",
  description:
    "Basktre per-IP limits, workspace requests per minute, concurrent streams, monthly token limits, request size and stream timeouts.",
  alternates: { canonical: "/docs/rate-limits" }
};

export default function RateLimitsPage() {
  return (
    <DocPageLayout
      path="/docs/rate-limits"
      title="Rate limits & capacity"
      intro="Basktre applies these limits before it sends a request to a model provider."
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
            <td><strong>Requests per IP address</strong></td>
            <td>100 requests/s, with bursts of up to 100</td>
            <td><code className="font-mono text-[13px]">429</code> + <code className="font-mono text-[13px]">Retry-After</code></td>
            <td>Applies to each client IP address.</td>
          </tr>
          <tr>
            <td><strong>Workspace requests / min</strong></td>
            <td><code className="font-mono text-[13px]">300</code> req/min per workspace</td>
            <td><code className="font-mono text-[13px]">429</code> + <code className="font-mono text-[13px]">Retry-After</code></td>
            <td>Counted per calendar minute. <code className="font-mono text-[13px]">Retry-After</code> is the number of seconds until the next minute starts.</td>
          </tr>
          <tr>
            <td><strong>Workspace open streams</strong></td>
            <td><code className="font-mono text-[13px]">50</code> concurrent streams, counted per server</td>
            <td><code className="font-mono text-[13px]">429</code> + <code className="font-mono text-[13px]">Retry-After: 5</code></td>
            <td>Applies to the inference routes (<code className="font-mono text-[13px]">POST /v1/chat/completions</code>, <code className="font-mono text-[13px]">/v1/messages</code>, <code className="font-mono text-[13px]">/v1/responses</code>, <code className="font-mono text-[13px]">/api/v1/models/stream</code>).</td>
          </tr>
          <tr>
            <td><strong>Service capacity</strong></td>
            <td>Shared by all requests to a server</td>
            <td><code className="font-mono text-[13px]">503</code> + <code className="font-mono text-[13px]">Retry-After: 5</code></td>
            <td>Returned when a server has no room for another request. Wait and try again.</td>
          </tr>
          <tr>
            <td><strong>Workspace monthly tokens</strong></td>
            <td>No limit by default</td>
            <td><code className="font-mono text-[13px]">429 RATE_LIMIT_EXCEEDED</code></td>
            <td>Optional cap on the input and output tokens used in the current UTC calendar month.</td>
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
        When a workspace sets a <code className="font-mono text-[13px]">monthly_token_limit</code>, Basktre checks the month&apos;s total when a request arrives and adds the request&apos;s input and output tokens when it finishes. Requests that are free under the <Link href="/docs/interrupted-streams">interrupted stream rules</Link> do not count. The limit must be a positive number; <code className="font-mono text-[13px]">null</code> removes it.
      </p>

      <h2>Handling upstream 429s &amp; retries</h2>
      <p>
        Upstream model providers also enforce their own RPM/TPM limits. When a primary provider key returns <code className="font-mono text-[13px]">429</code> before the model produces output, Basktre retries your remaining credentials (managed keys, or up to 3 active BYOK keys per provider, with up to 8 attempts in total) and then your{" "}
        <Link href="/docs/fallback">workspace fallback chain</Link> automatically before returning <code className="font-mono text-[13px]">429 RATE_LIMIT_EXCEEDED</code> to your client.
      </p>

      <h2>Request size &amp; stream timeouts</h2>
      <ul>
        <li><strong>Request body limit:</strong> 16 MiB (<code className="font-mono text-[13px]">16,777,216</code> bytes; returns <code className="font-mono text-[13px]">413 REQUEST_TOO_LARGE</code>).</li>
        <li><strong>First visible event timeout:</strong> 120 seconds (60 seconds on non-final fallback attempts). A model that is still sending hidden reasoning is not cut off; the idle timeout applies instead.</li>
        <li><strong>Keepalives:</strong> once the provider has started responding, 15 seconds without visible output opens the stream and sends a keepalive, then another every 15 seconds. A failure after that arrives as an error event inside an HTTP <code className="font-mono text-[13px]">200</code> response. A provider that sends nothing at all still returns HTTP <code className="font-mono text-[13px]">504</code>. Nothing is sent while Basktre can still move to another key or fallback model (up to 60 seconds per attempt). Attempts run one after another, up to 8, so with fallbacks or several keys give your client a read timeout of several minutes.</li>
        <li><strong>Idle timeout between events:</strong> 60 seconds.</li>
        <li><strong>Total request deadline:</strong> 900 seconds (15 minutes).</li>
      </ul>
    </DocPageLayout>
  );
}
