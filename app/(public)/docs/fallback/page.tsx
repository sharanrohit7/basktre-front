import type { Metadata } from "next";
import Link from "next/link";
import { DocPageLayout } from "@/components/docs/DocPageLayout";

export const metadata: Metadata = {
  title: "Fallback & Retries — Basktre API Docs",
  description:
    "How Basktre workspace model fallback chains, credential failover, commit points, and routing headers work across native and /v1 APIs.",
  alternates: { canonical: "/docs/fallback" }
};

export default function FallbackPage() {
  return (
    <DocPageLayout
      path="/docs/fallback"
      title="Fallback & credential retries"
      intro="Configure ordered per-model fallback chains in your workspace so provider outages, rate limits, or revoked keys never stall an agent before output begins."
    >
      <h2>How failover works</h2>
      <p>
        A workspace admin can define up to <strong>3</strong> ordered fallback model tags per primary model (under{" "}
        <Link href="/dashboard/settings">Settings</Link> or via <code className="font-mono text-[13px]">PUT /api/v1/workspace/:id/fallbacks/:primary_model_tag</code>). Rules apply uniformly across{" "}
        <code className="font-mono text-[13px]">/api/v1/models/stream</code>,{" "}
        <code className="font-mono text-[13px]">/v1/chat/completions</code>,{" "}
        <code className="font-mono text-[13px]">/v1/responses</code>, and{" "}
        <code className="font-mono text-[13px]">/v1/messages</code>.
      </p>
      <ol>
        <li>
          <strong>Same-model credential retries first:</strong> before moving to a fallback model, Basktre tries available credentials for the primary model (managed credentials, or your active <Link href="/docs/byok">BYOK keys</Link>, up to 3 per provider, in priority order). A request makes at most 8 attempts in total.
        </li>
        <li>
          <strong>Ordered fallback models next:</strong> if all credentials for the primary fail before the commit point, Basktre resolves each fallback model in order, verifies workspace capabilities and wallet hold (resizing if necessary), and retries until one begins streaming.
        </li>
      </ol>

      <h2>The commit point rule</h2>
      <p>
        <strong>Fallback only happens before the model produces output</strong> (text, reasoning, tool call, citation, or the end of the answer). Reasoning you asked to hide counts here too. After that the request stays on that model: Basktre never joins two models into one reply.
      </p>
      <ul>
        <li>
          <strong>Before commit point (eligible for fallback):</strong> provider errors (<code className="font-mono text-[13px]">429</code> rate limits, <code className="font-mono text-[13px]">5xx</code> outages, <code className="font-mono text-[13px]">PROVIDER_AUTH_ERROR</code>, <code className="font-mono text-[13px]">PROVIDER_BILLING_ERROR</code>, <code className="font-mono text-[13px]">PROVIDER_MODEL_NOT_FOUND</code>), connection errors, or a <code className="font-mono text-[13px]">60s</code> first-chunk timeout when another candidate remains. If a fallback candidate returns a validation error (<code className="font-mono text-[13px]">400</code>), Basktre skips to the next fallback rather than aborting immediately.
        </li>
        <li>
          <strong>Request-side errors on the primary (never fall back):</strong> malformed JSON, missing required headers, client cancellation, or capability mismatches requested on the primary return immediately without hiding your request error behind a fallback.
        </li>
      </ul>

      <h2>Rule constraints</h2>
      <ul>
        <li><strong>1 to 3 fallbacks</strong> per primary model.</li>
        <li><strong>No self-references or cycles:</strong> checked on save.</li>
        <li><strong>Non-transitive:</strong> if model A falls back to B, Basktre does not recursively follow B&apos;s own fallback list, keeping total worst-case attempts bounded.</li>
      </ul>

      <h2>Observing which model served</h2>
      <ul>
        <li>
          <strong>HTTP headers (all routes):</strong> <code className="font-mono text-[13px]">X-Basktre-Served-Model</code> always names the serving catalog tag. When a fallback served, <code className="font-mono text-[13px]">X-Basktre-Fallback-From</code> names the originally requested primary tag.
        </li>
        <li>
          <strong>Compatible <code className="font-mono text-[13px]">/v1/*</code> bodies:</strong> every OpenAI chunk, Responses lifecycle payload, and Anthropic <code className="font-mono text-[13px]">message_start</code> carries the actual serving model tag in <code className="font-mono text-[13px]">model</code>.
        </li>
        <li>
          <strong>Native SSE stream:</strong> the first <code className="font-mono text-[13px]">chunk</code> adds <code className="font-mono text-[13px]">served_model</code> and (if switched) <code className="font-mono text-[13px]">fallback_from</code>.
        </li>
      </ul>

      <h2>Disabling fallback per request (Native API)</h2>
      <p>
        On <code className="font-mono text-[13px]">POST /api/v1/models/stream</code>, pass{" "}
        <code className="font-mono text-[13px]">{`"fallback": { "enabled": false }`}</code> to skip the workspace fallback rule for a single call. The compatible <code className="font-mono text-[13px]">/v1/*</code> endpoints keep strict official request schemas without custom fallback body toggles.
      </p>
    </DocPageLayout>
  );
}
