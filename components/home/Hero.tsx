import Link from "next/link";
import GoogleSignInButton from "@/components/ui/GoogleSignInButton";
import RunLog from "./RunLog";

export default function Hero() {
  return (
    <section className="mx-auto grid max-w-[1120px] items-center gap-14 px-6 pb-20 pt-14 lg:grid-cols-[1.05fr_1fr] lg:px-12 lg:pb-28 lg:pt-20">
      <div>
        <h1 className="font-display max-w-[15ch] text-[clamp(40px,5.4vw,64px)] leading-[1.02] tracking-[-0.035em]">
          The model gateway for agents that call tools.
        </h1>
        <p className="mt-6 max-w-[46ch] text-[18px] leading-[1.65] text-[var(--text-2)]">
          One API key for GPT, Claude, Gemini, Llama and DeepSeek. Tool calls, parallel tool calls and streaming work
          the same way on every model, and when a model fails before it answers, your fallback models take over.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <GoogleSignInButton />
          <Link href="/docs" className="btn-secondary !py-[11px]">
            Read the docs
          </Link>
        </div>
        <p className="mt-5 text-[14px] text-[var(--text-3)]">
          $1 of free credit when you sign up. A 4% fee added on top when you add funds, and nothing on top of model prices.
        </p>
      </div>
      <RunLog />
    </section>
  );
}
