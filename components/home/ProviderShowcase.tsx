import Link from "next/link";
import ModelTable from "@/components/models/ModelTable";
import type { Provider } from "@/types";

/** A short list of popular models. The full catalog is on the pricing page. */
export default function ProviderShowcase({ initialProviders = [] }: { initialProviders?: Provider[] }) {
  return (
    <section className="section" id="providers">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h2 className="font-display text-[clamp(30px,3.6vw,42px)] leading-[1.08]">Live models, listed prices.</h2>
          <p className="mt-4 max-w-[52ch] text-[17px] leading-[1.65] text-[var(--text-2)]">
            OpenAI, Anthropic and DeepSeek models, billed from your USD wallet at the price shown here with zero token
            markup. Prices load from the live catalog every hour.
          </p>
        </div>
        <Link href="/llm-api-pricing" className="btn-secondary">
          See all models and prices
        </Link>
      </div>
      <div className="mt-10">
        {initialProviders.length > 0 ? (
          <ModelTable providers={initialProviders} caption="Popular models and their prices" />
        ) : (
          <p className="rounded-[var(--radius-lg)] border border-[var(--border)] p-6 text-[15px] text-[var(--text-2)]">
            Live prices could not be loaded right now. The full list is on the{" "}
            <Link href="/llm-api-pricing" className="text-[var(--accent)] underline-offset-4 hover:underline">
              models page
            </Link>
            .
          </p>
        )}
      </div>
    </section>
  );
}
