import Link from "next/link";
import Capabilities from "@/components/home/Capabilities";
import CodeSwitch from "@/components/home/CodeSwitch";
import FAQ from "@/components/home/FAQ";
import Hero from "@/components/home/Hero";
import ProviderShowcase from "@/components/home/ProviderShowcase";
import ReceiptSection from "@/components/home/ReceiptSection";
import RoutingSection from "@/components/home/RoutingSection";
import SignUpOffer from "@/components/home/SignUpOffer";
import GoogleSignInButton from "@/components/ui/GoogleSignInButton";
import { getProviders } from "@/lib/server/pricing";
import { selectFeaturedProviders } from "@/lib/pricing";

const resources = [
  ["/unified-llm-api", "Unified LLM API", "Reach OpenAI GPT, Anthropic Claude and DeepSeek through one API."],
  ["/llm-router", "Automatic routing", "How auto routing picks a model, and when to pin one instead."],
  ["/llm-api-pricing", "Models and prices", "Search every model by provider, price and tool support."],
  ["/llm-api-cost-calculator", "Cost calculator", "Estimate the monthly cost of a workload, fees included."],
  ["/openrouter-alternative", "Compared with OpenRouter", "Pricing, routing, privacy and compatibility side by side."],
  ["/privacy/no-logging", "No-logging architecture", "What Basktre stores, what it discards, and why."]
];

export default async function HomePage() {
  const featuredProviders = selectFeaturedProviders(await getProviders());
  return (
    <>
      <Hero />
      <CodeSwitch />
      <ReceiptSection />
      <RoutingSection />
      <Capabilities />
      <ProviderShowcase initialProviders={featuredProviders} />
      <SignUpOffer />
      <FAQ />

      <section aria-labelledby="resources-heading" className="border-t border-[var(--border)]">
        <div className="mx-auto max-w-[1120px] px-6 py-20 lg:px-12">
          <h2 id="resources-heading" className="font-display text-[clamp(26px,3vw,34px)] leading-[1.1]">
            Learn more about Basktre
          </h2>
          <ul className="mt-8 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
            {resources.map(([href, title, description]) => (
              <li key={href} className="border-t border-[var(--border)]">
                <Link href={href} className="group block py-5">
                  <span className="font-semibold text-[var(--text)] group-hover:text-[var(--accent)]">{title}</span>
                  <span className="mt-1 block text-[15px] leading-6 text-[var(--text-2)]">{description}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="start-building" className="bg-[var(--ink)] text-white">
        <div className="mx-auto grid max-w-[1120px] items-center gap-10 px-6 py-20 lg:grid-cols-[1fr_auto] lg:px-12 lg:py-24">
          <div>
            <h2 className="font-display max-w-[20ch] text-[clamp(32px,4vw,48px)] leading-[1.05]">
              Give your agents every model through one key.
            </h2>
            <p className="mt-4 max-w-[48ch] text-[17px] leading-[1.65] text-white/70">
              Sign up with Google, get $1 of credit, and make your first request in a couple of minutes.
            </p>
          </div>
          <div className="flex flex-col gap-4">
            <GoogleSignInButton />
            <Link href="/docs" className="text-[15px] text-white/75 underline-offset-4 hover:text-white hover:underline">
              Read the quick start in the docs
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
