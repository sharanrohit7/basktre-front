import type { Metadata } from "next";
import Link from "next/link";
import ByokSection from "@/components/home/ByokSection";
import CodeSwitch from "@/components/home/CodeSwitch";
import FAQ from "@/components/home/FAQ";
import Hero from "@/components/home/Hero";
import PayloadDiff from "@/components/home/PayloadDiff";
import PricingIndia from "@/components/home/PricingIndia";
import ProviderShowcase from "@/components/home/ProviderShowcase";
import RoutingSection from "@/components/home/RoutingSection";
import SignUpOffer from "@/components/home/SignUpOffer";
import { HOME_FAQS } from "@/components/home/faqData";
import JsonLd from "@/components/seo/JsonLd";
import { siteConfig } from "@/config/site";
import { GUIDES } from "@/lib/guides";
import { getProviders } from "@/lib/server/pricing";
import { selectFeaturedProviders } from "@/lib/pricing";

export const metadata: Metadata = {
  alternates: { canonical: "/" }
};

const resources = [
  ["/byok-llm-gateway", "BYOK LLM gateway", "Use your own keys through one endpoint for $0."],
  ["/upi-llm-api", "Pay for LLM APIs with UPI", "Top up in rupees, spend in dollars, every charge shown."],
  ["/card-declined-fix", "Card declined on an AI API?", "Why Indian cards fail on foreign billing pages, and what to do."],
  ["/llm-api-pricing", "Models and prices", "Every live model by provider, price and tool support."],
  ["/openrouter-alternative", "Compared with OpenRouter", "Fees, BYOK, payments and endpoints side by side."],
  ["/litellm-alternative", "Compared with LiteLLM", "A hosted gateway versus running your own proxy."]
];

const softwareApplication = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "@id": `${siteConfig.url}/#app`,
  name: "Basktre",
  url: siteConfig.url,
  applicationCategory: "DeveloperApplication",
  operatingSystem: "Any (HTTPS API)",
  description: siteConfig.description,
  publisher: { "@id": `${siteConfig.url}/#organization` },
  featureList: [
    "OpenAI-compatible streaming endpoint at https://api.basktre.in/v1",
    "Anthropic-compatible streaming endpoint at https://api.basktre.in",
    "OpenAI, Anthropic and DeepSeek models",
    "Tool calling, structured output, reasoning, web search and prompt caching",
    "Fallback chains and BYOK key failover",
    "No prompt or response body logging",
    "INR top-ups over UPI"
  ],
  offers: [
    {
      "@type": "Offer",
      name: "BYOK workspace",
      price: "0",
      priceCurrency: "USD",
      description: "Use your own OpenAI, Anthropic or DeepSeek keys. $0 from Basktre, no monthly call cap; 300 requests/min and 50 concurrent streams."
    },
    {
      "@type": "Offer",
      name: "Managed workspace",
      price: "0",
      priceCurrency: "USD",
      description: "Pay as you go from a USD wallet at listed per-token prices with zero token markup. $1 free credit for eligible new users."
    }
  ]
};

const faqPage = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: HOME_FAQS.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } }))
};

export default async function HomePage() {
  const featuredProviders = selectFeaturedProviders(await getProviders());
  return (
    <>
      <JsonLd data={softwareApplication} />
      <JsonLd data={faqPage} />
      <Hero />
      <CodeSwitch />
      <ByokSection />
      <PayloadDiff />
      <PricingIndia />
      <ProviderShowcase initialProviders={featuredProviders} />
      <RoutingSection />
      <FAQ />

      <section aria-labelledby="guides-heading" className="border-t border-[var(--border)]">
        <div className="mx-auto max-w-[1120px] px-6 py-20 lg:px-12">
          <div className="grid gap-12 lg:grid-cols-2">
            <div>
              <h2 id="guides-heading" className="font-display text-[clamp(26px,3vw,34px)] leading-[1.1]">Coding agent guides</h2>
              <ul className="mt-6">
                {GUIDES.map((g) => (
                  <li key={g.slug} className="border-t border-[var(--border)]">
                    <Link href={`/guides/${g.slug}`} className="group flex items-baseline justify-between gap-4 py-4">
                      <span className="font-semibold group-hover:text-[var(--accent)]">{g.name}</span>
                      <code className="font-mono text-[13px] text-[var(--text-3)]">{g.endpoint}</code>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="font-display text-[clamp(26px,3vw,34px)] leading-[1.1]">Read next</h2>
              <ul className="mt-6">
                {resources.map(([href, title, description]) => (
                  <li key={href} className="border-t border-[var(--border)]">
                    <Link href={href} className="group block py-4">
                      <span className="font-semibold group-hover:text-[var(--accent)]">{title}</span>
                      <span className="mt-0.5 block text-[15px] leading-6 text-[var(--text-2)]">{description}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <SignUpOffer />
    </>
  );
}
