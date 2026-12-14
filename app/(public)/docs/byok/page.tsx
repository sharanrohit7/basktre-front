import type { Metadata } from "next";
import Link from "next/link";
import { DocPageLayout } from "@/components/docs/DocPageLayout";

export const metadata: Metadata = {
  title: "BYOK (Bring Your Own Key) — Basktre API Docs",
  description:
    "How BYOK workspaces store encrypted OpenAI, Anthropic, and DeepSeek keys, reorder failover credentials, and route with zero Basktre token charges.",
  alternates: { canonical: "/docs/byok" }
};

export default function ByokPage() {
  return (
    <DocPageLayout
      path="/docs/byok"
      title="BYOK (Bring Your Own Key)"
      intro="Run unified routing, tool calling, reasoning normalization, fallback chains, and usage analytics using your own OpenAI, Anthropic, and DeepSeek provider keys."
    >
      <h2>How BYOK workspaces differ from managed workspaces</h2>
      <table>
        <thead>
          <tr>
            <th>Behavior</th>
            <th>Managed workspace</th>
            <th>BYOK workspace</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Provider credentials</strong></td>
            <td>Basktre&apos;s pooled provider keys</td>
            <td>Your workspace&apos;s own encrypted provider keys</td>
          </tr>
          <tr>
            <td><strong>Basktre token billing</strong></td>
            <td>Prepaid USD wallet hold + per-token settlement</td>
            <td><strong>$0 Basktre charge</strong> (no wallet hold or deduction; provider bills you directly)</td>
          </tr>
          <tr>
            <td><strong><code className="font-mono text-[13px]">$1.00</code> signup credit</strong></td>
            <td>Granted once on user&apos;s first managed workspace</td>
            <td>Does not consume or require signup credit</td>
          </tr>
          <tr>
            <td><strong><code className="font-mono text-[13px]">model: &quot;auto&quot;</code></strong></td>
            <td>Supported</td>
            <td>Not available (<code className="font-mono text-[13px]">auto</code> is managed-only; specify a catalog model tag)</td>
          </tr>
          <tr>
            <td><strong>Fallback rules &amp; analytics</strong></td>
            <td>Supported</td>
            <td>Supported across your configured BYOK providers</td>
          </tr>
        </tbody>
      </table>

      <h2>Security &amp; key storage</h2>
      <ul>
        <li>Provider API keys are encrypted server-side with AES-256 (<code className="font-mono text-[13px]">encryption_key</code>) before storage; only a short key suffix and optional label are returned to the dashboard.</li>
        <li>Your applications continue to authenticate to Basktre with your workspace <code className="font-mono text-[13px]">sk-...</code> key (never send raw upstream provider keys inside inference API headers).</li>
        <li>Prompts and provider keys are never written to production logs.</li>
      </ul>

      <h2>Multiple keys &amp; priority order</h2>
      <p>
        You can store multiple keys per provider under <Link href="/dashboard/provider-keys">Provider Keys</Link> (or via the dashboard management endpoints{" "}
        <code className="font-mono text-[13px]">POST /api/v1/workspace/:id/byok/credentials/:provider</code> and{" "}
        <code className="font-mono text-[13px]">PUT /api/v1/workspace/:id/byok/credentials/:provider/order</code>):
      </p>
      <ul>
        <li>Basktre tries active keys for the target provider in your exact priority order.</li>
        <li>If key #1 hits an upstream rate limit (<code className="font-mono text-[13px]">429</code>), auth rejection, or 5xx before streaming starts, Basktre automatically retries key #2 before moving to any <Link href="/docs/fallback">workspace fallback model</Link>.</li>
        <li>Per-key and per-credential usage breakdowns are available on the dashboard analytics endpoints (<code className="font-mono text-[13px]">/api/v1/dashboard/workspace/:id/usage/by-key</code>).</li>
      </ul>

      <h2>Checking BYOK model availability</h2>
      <p>
        Call <code className="font-mono text-[13px]">GET /api/v1/models/catalog</code> with your workspace key: models whose provider lacks an active BYOK credential on your workspace report{" "}
        <code className="font-mono text-[13px]">available: false</code> with{" "}
        <code className="font-mono text-[13px]">unavailable_reason: &quot;no_byok_credential&quot;</code>. Note that the deprecated provider-wide <code className="font-mono text-[13px]">PUT/DELETE /byok/credentials/:provider</code> routes carry a Sunset header for{" "}
        <code className="font-mono text-[13px]">2027-03-31</code>; prefer the per-credential <code className="font-mono text-[13px]">POST</code> / <code className="font-mono text-[13px]">DELETE .../:credential_id</code> routes.
      </p>
    </DocPageLayout>
  );
}
