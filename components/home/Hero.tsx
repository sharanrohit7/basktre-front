import Link from "next/link";
import GetKeyButton from "@/components/auth/GetKeyButton";
import RunLog from "./RunLog";

const proof = [
  { term: "$0 BYOK", detail: "300 req/min, 50 streams, no monthly cap" },
  { term: "UPI top-ups", detail: "USD wallet, zero token markup" },
  { term: "Zero prompt logs", detail: "We keep token counts, not text" },
  { term: "$1 free credit", detail: "Eligible new accounts, no card" }
];

export default function Hero() {
  return (
    <section className="mx-auto grid max-w-[1120px] items-center gap-12 px-6 pb-20 pt-12 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:px-12 lg:pb-28 lg:pt-20">
      <div className="min-w-0">
        <p className="text-[14px] font-medium text-[var(--accent)]">For Claude Code, Codex CLI and your own apps</p>
        <h1 className="font-display mt-3 max-w-[16ch] text-[clamp(38px,5.4vw,62px)] leading-[1.03] tracking-[-0.035em]">
          A streaming LLM gateway for coding agents and apps.
        </h1>
        <p className="mt-6 max-w-[48ch] text-[18px] leading-[1.65] text-[var(--text-2)]">
          One key for GPT, Claude and DeepSeek over OpenAI- and Anthropic-compatible endpoints. Bring your own keys
          and pay us $0, or top up in rupees over UPI. We never store your prompts or responses.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <GetKeyButton mode="signup" />
          <Link href="/guides/claude-code" className="py-2 text-[15px] font-medium text-[var(--text)] underline-offset-4 hover:underline">
            Set up Claude Code →
          </Link>
        </div>
        <dl className="mt-10 grid max-w-[520px] grid-cols-2 gap-x-6 gap-y-5 border-t border-[var(--border)] pt-6">
          {proof.map((p) => (
            <div key={p.term}>
              <dt className="text-[15px] font-semibold">{p.term}</dt>
              <dd className="mt-0.5 text-[14px] leading-5 text-[var(--text-2)]">{p.detail}</dd>
            </div>
          ))}
        </dl>
      </div>
      <RunLog />
    </section>
  );
}
