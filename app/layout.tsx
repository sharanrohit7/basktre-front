import type { Metadata } from "next";
import { Instrument_Sans, JetBrains_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Providers } from "./providers";
import "./globals.css";
import { siteConfig } from "@/config/site";

// One family for text and headings, one for code and API values.
const sans = Instrument_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: "Basktre — Intelligent LLM Router & Unified AI API Gateway", template: "%s | Basktre" },
  description: "Access GPT, Claude, Gemini, Llama, DeepSeek and more through one API. Basktre automatically routes requests to cost-effective models with zero prompt or response logging.",
  keywords: ["LLM router", "unified LLM API", "AI API gateway", "LLM API pricing", "OpenRouter alternative"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website", url: siteConfig.url, siteName: "Basktre",
    title: "Basktre — Intelligent LLM Router & Unified AI API Gateway",
    description: "One API for a growing model catalog, automatic cost routing, transparent pricing, and no prompt or response logging.",
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "Basktre intelligent LLM router" }]
  },
  twitter: { card: "summary_large_image", title: "Basktre — Intelligent LLM Router", description: "One API for a growing model catalog, automatically routed for lower cost.", images: ["/opengraph-image"] },
  robots: { index: true, follow: true },
  icons: {
    icon: "/icon",
    apple: "/apple-icon",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${sans.variable} ${mono.variable} font-sans`}>
        <Providers>{children}</Providers>
        <Analytics />
        <SpeedInsights />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          "@context": "https://schema.org", "@graph": [
            {
              "@type": "Organization", "@id": `${siteConfig.url}/#organization`, name: siteConfig.name,
              legalName: "Microstack Labs", url: siteConfig.url, logo: { "@type": "ImageObject", url: siteConfig.logo },
              description: siteConfig.description, email: "tech@basktre.in",
              ...(siteConfig.socialProfiles.length > 0 ? { sameAs: siteConfig.socialProfiles } : {})
            },
            {
              "@type": "WebSite", "@id": `${siteConfig.url}/#website`, url: siteConfig.url, name: siteConfig.name,
              description: siteConfig.description, inLanguage: "en", publisher: { "@id": `${siteConfig.url}/#organization` }
            }
          ]
        }).replace(/</g, "\\u003c") }} />
      </body>
    </html>
  );
}
