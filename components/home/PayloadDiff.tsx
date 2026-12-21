import Link from "next/link";

const request = `POST /v1/messages  (stream: true)
{
  "model": "claude-sonnet-4-6",
  "system": "You are a coding agent working in…",
  "messages": [
    { "role": "user",
      "content": "Refactor src/billing.ts so that…" }
  ],
  "tools": [ …14 tool definitions… ]
}
← 812 tokens streamed back to your terminal`;

const stored = `{
  "request_id": "req_8f2c41a9",
  "key_id": "key_3b7e",
  "model_requested": "claude-sonnet-4-6",
  "model_served": "claude-sonnet-4-6",
  "input_tokens": 31240,
  "cached_input_tokens": 27012,
  "output_tokens": 812,
  "cost_usd": 0.0330,
  "status": "completed",
  "latency_ms": 4210,
  "created_at": "2026-12-21T09:14:03Z"
}`;

export default function PayloadDiff() {
  return (
    <section id="zero-logs" aria-labelledby="zero-logs-heading" className="border-y border-[var(--border)] bg-[var(--surface-sunken)]">
      <div className="mx-auto max-w-[1120px] px-6 py-20 lg:px-12 lg:py-24">
        <div className="max-w-[60ch]">
          <h2 id="zero-logs-heading" className="font-display text-[clamp(30px,3.6vw,42px)] leading-[1.08]">
            We keep the receipt, not the prompt.
          </h2>
          <p className="mt-4 text-[17px] leading-[1.65] text-[var(--text-2)]">
            Your request streams to the provider and the reply streams back to you. Once the stream ends, all Basktre
            has left is the billing row on the right. The model provider&apos;s own data terms still apply.
          </p>
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          <figure className="min-w-0 overflow-hidden rounded-[var(--radius-lg)] border border-[var(--danger-border)] bg-white">
            <figcaption className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--danger-border)] bg-[var(--danger-light)] px-4 py-2.5 text-[14px]">
              <span className="font-semibold">What your agent sends</span>
              <span className="font-medium text-[var(--danger)]">Streamed through, never stored</span>
            </figcaption>
            <pre className="overflow-x-auto px-4 py-4 font-mono text-[12.5px] leading-[1.7] text-[var(--text-2)] line-through decoration-[var(--danger)]/40" tabIndex={0}>
              {request}
            </pre>
          </figure>
          <figure className="min-w-0 overflow-hidden rounded-[var(--radius-lg)] border border-[var(--success-border)] bg-white">
            <figcaption className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--success-border)] bg-[var(--success-light)] px-4 py-2.5 text-[14px]">
              <span className="font-semibold">What Basktre stores</span>
              <span className="font-medium text-[var(--success)]">Billing metadata only</span>
            </figcaption>
            <pre className="overflow-x-auto px-4 py-4 font-mono text-[12.5px] leading-[1.7] text-[var(--text)]" tabIndex={0}>
              {stored}
            </pre>
          </figure>
        </div>

        <div className="mt-6 flex flex-wrap items-baseline justify-between gap-4">
          <p className="text-[15px]">
            Prompt and response bytes stored: <strong className="font-mono text-[20px]">0</strong>
          </p>
          <p className="text-[13px] text-[var(--text-3)]">Illustrative request. Field names simplified.</p>
          <Link href="/privacy/no-logging" className="py-1 text-[15px] font-medium text-[var(--accent)] underline-offset-4 hover:underline">
            Read the no-logging architecture →
          </Link>
        </div>
      </div>
    </section>
  );
}
