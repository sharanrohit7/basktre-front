import type { Metadata } from "next";
import Link from "next/link";
import { DocPageLayout } from "@/components/docs/DocPageLayout";

export const metadata: Metadata = {
  title: "Interrupted Streams & Settlement Rules — Basktre API Docs",
  description:
    "Exactly how Basktre settles prepaid wallet holds when a stream finishes normally, disconnects early, hits a timeout, or fails on the provider side.",
  alternates: { canonical: "/docs/interrupted-streams" }
};

export default function InterruptedStreamsPage() {
  return (
    <DocPageLayout
      path="/docs/interrupted-streams"
      title="Interrupted streams"
      intro="Every managed request follows four deterministic settlement rules so you are never charged when nothing arrived or when the upstream provider or server failed."
    >
      <h2>Settlement rules at a glance</h2>
      <table>
        <thead>
          <tr>
            <th>Outcome</th>
            <th>Condition</th>
            <th>What you pay</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Normal completion (usage reported)</strong></td>
            <td>Stream finishes cleanly and provider returned token usage.</td>
            <td>Exact provider-reported usage (uncached input, cache read/write, output, web search calls).</td>
          </tr>
          <tr>
            <td><strong>Normal completion (no usage reported)</strong></td>
            <td>Stream finishes cleanly, output delivered, provider omitted usage.</td>
            <td>Pre-run input token estimate + delivered output token count.</td>
          </tr>
          <tr>
            <td><strong>Client disconnect or 900s request time limit</strong></td>
            <td>Client closed the connection or Basktre&apos;s 900-second total timeout elapsed <em>after</em> at least one output event was delivered.</td>
            <td>Input tokens (<code className="font-mono text-[13px]">max(input_estimate, reported_prompt_tokens)</code>) + delivered output tokens (<code className="font-mono text-[13px]">max(delivered_output_tokens, reported_completion_tokens)</code>), plus any reported web search calls and cache activity when <code className="font-mono text-[13px]">reported_prompt_tokens &gt;= input_estimate</code>.</td>
          </tr>
          <tr>
            <td><strong>Provider failure, timeout, server restart, or empty delivery</strong></td>
            <td>Provider errored, timed out waiting for first event (120s) or next event (60s idle), server shut down/restarted, or nothing was delivered before close.</td>
            <td><strong>Free ($0).</strong> The entire pre-run wallet hold is released.</td>
          </tr>
        </tbody>
      </table>

      <h2>How interrupted accounting works</h2>
      <p>
        During every stream, Basktre tracks:
      </p>
      <ul>
        <li><code className="font-mono text-[13px]">deliveredAny</code>: whether any text, reasoning, tool call, or terminal output chunk reached your connection.</li>
        <li><code className="font-mono text-[13px]">deliveredOutputTokens</code>: incremental output tokens counted from the chunks actually delivered to the client.</li>
        <li><code className="font-mono text-[13px]">termination</code>: why the stream ended (<code className="font-mono text-[13px]">termFinished</code>, <code className="font-mono text-[13px]">termClientDisconnect</code>, <code className="font-mono text-[13px]">termTotalTimeout</code>, <code className="font-mono text-[13px]">termProviderFailed</code>, <code className="font-mono text-[13px]">termProviderSilent</code>, or <code className="font-mono text-[13px]">termServerRestart</code>).</li>
      </ul>
      <p>
        On client cancellation or server timeout after output begins, settlement uses a detached background context with a bounded timeout and falls back to the SQS charge queue if the immediate SQL settle cannot finish, preventing dangling holds. Unsettled holds also expire automatically after <code className="font-mono text-[13px]">request_timeout_seconds + 10 minutes</code> grace time via the hold reaper.
      </p>

      <h2>What happens to <code className="font-mono text-[13px]">BYOK</code> and fallbacks?</h2>
      <ul>
        <li><strong>BYOK workspaces:</strong> never place holds or charges in Basktre (<code className="font-mono text-[13px]">$0</code> regardless of termination reason).</li>
        <li><strong>Fallback switches:</strong> if a primary attempt fails <em>before</em> the first deliverable chunk, the hold is resized cleanly if needed for the fallback candidate; if the fallback also fails before delivering any chunk, the hold is released at <strong>$0</strong>.</li>
      </ul>
      <p>
        Related: <Link href="/docs/billing">Billing, platform fee &amp; GST</Link> and <Link href="/docs/fallback">Workspace fallbacks</Link>.
      </p>
    </DocPageLayout>
  );
}
