import type { Metadata } from "next";
import Link from "next/link";
import { DocPageLayout } from "@/components/docs/DocPageLayout";

export const metadata: Metadata = {
  title: "Interrupted Streams & Settlement Rules — Basktre API Docs",
  description:
    "What you pay when a stream finishes, you disconnect, a time limit is reached, the provider fails, or Basktre restarts.",
  alternates: { canonical: "/docs/interrupted-streams" }
};

export default function InterruptedStreamsPage() {
  return (
    <DocPageLayout
      path="/docs/interrupted-streams"
      title="Interrupted streams"
      intro="What you pay on a managed workspace when a stream finishes, is interrupted, or fails."
    >
      <h2>Settlement rules at a glance</h2>
      <table>
        <thead>
          <tr>
            <th>What happened</th>
            <th>What you pay</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>The stream completed and the provider reported usage</strong></td>
            <td>The reported usage: input, cache reads and writes, output (including reasoning) and web searches. This applies even if the answer has no visible text, for example when reasoning used the whole output limit.</td>
          </tr>
          <tr>
            <td><strong>The stream completed without reported usage, after visible output</strong></td>
            <td>Our estimate of the input tokens plus the output tokens Basktre received.</td>
          </tr>
          <tr>
            <td><strong>You disconnected, or the 900-second request limit was reached, after visible output</strong></td>
            <td>Input tokens as reported by the provider, with cached tokens at their cache rates (our estimate if none were reported), plus the output Basktre had received or the provider had reported by then, plus any web searches reported so far.</td>
          </tr>
          <tr>
            <td><strong>You disconnected, or the request limit was reached, before visible output</strong></td>
            <td><strong>Nothing ($0).</strong></td>
          </tr>
          <tr>
            <td><strong>The provider failed, or stopped responding</strong></td>
            <td><strong>Nothing ($0)</strong>, even if part of the answer had arrived.</td>
          </tr>
          <tr>
            <td><strong>The stream was cut by a planned Basktre restart</strong></td>
            <td><strong>Nothing ($0).</strong></td>
          </tr>
        </tbody>
      </table>

      <h2>What counts as visible output</h2>
      <p>
        Answer text, tool calls, citations, and reasoning that is returned to you all count. Keepalives do not count, and neither does reasoning you asked to hide: <code className="font-mono text-[13px]">reasoning.exclude: true</code> on Chat Completions and the native API, <code className="font-mono text-[13px]">reasoning.summary: &quot;none&quot;</code> on Responses, or a <code className="font-mono text-[13px]">/v1/messages</code> request that does not enable thinking. On Responses, the encrypted reasoning item you receive to send back does count.
      </p>
      <ul>
        <li>If only hidden reasoning was generated when you disconnect, the request is free.</li>
        <li>Once visible output has arrived, the request is billed. If the stream completes, hidden reasoning tokens are included in the reported output, because the provider charges for them.</li>
      </ul>

      <h2>Keepalives and errors after the stream opens</h2>
      <p>
        While a model thinks, Basktre can open the stream and send a keepalive every 15 seconds. After the stream has opened, a failure arrives as an error event inside an HTTP <code className="font-mono text-[13px]">200</code> response, so check for error events as well as the status code. See <Link href="/docs/reasoning">Reasoning &amp; thinking</Link>.
      </p>

      <h2>What happens with BYOK and fallbacks?</h2>
      <ul>
        <li><strong>BYOK workspaces:</strong> Basktre places no hold and makes no charge. Your provider bills you under its own rules.</li>
        <li><strong>Fallbacks:</strong> if an attempt fails before the model produces output, the wallet hold is adjusted for the fallback model if needed. If every attempt fails, the hold is released and you pay nothing.</li>
      </ul>
      <p>
        Related: <Link href="/docs/billing">Billing, platform fee &amp; GST</Link> and <Link href="/docs/fallback">Workspace fallbacks</Link>.
      </p>
    </DocPageLayout>
  );
}
