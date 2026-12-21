import type { Metadata } from "next";
import Link from "next/link";
import PricingExplorer from "@/components/pricing/PricingExplorer";
import { SeoPage } from "@/components/seo/SeoPage";
import { getProviders } from "@/lib/server/pricing";

export const metadata: Metadata = {
  title: "LLM API Pricing: GPT, Claude & DeepSeek",
  description: "Compare current LLM API pricing across OpenAI GPT, Anthropic Claude and DeepSeek. Search input and output token rates with no per-token Basktre markup.",
  alternates: { canonical: "/llm-api-pricing" },
};

export default async function Page() {
  const providers = await getProviders();
  return (
    <SeoPage
      path="/llm-api-pricing"
      wide
     
      title="LLM API pricing, model by model"
      intro="Compare live input and output token rates for OpenAI, Anthropic and DeepSeek models. Basktre bills these rates from a USD wallet with zero token markup. Top-ups carry a 4% platform fee, plus 18% GST and a 2% FX spread on INR payments; BYOK costs $0."
    >
      <PricingExplorer providers={providers} />
      <p>Prices are in US dollars per million tokens and come from Basktre&apos;s public providers endpoint.</p>
      <p>Know your token volume? Use the <Link className="underline" href="/llm-api-cost-calculator">LLM API cost calculator</Link> to estimate a workload.</p>
    </SeoPage>
  );
}
