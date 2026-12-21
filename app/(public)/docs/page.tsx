import DocsContent from "@/components/docs/DocsContent";
import { Metadata } from "next";
import JsonLd from "@/components/seo/JsonLd";

export const metadata: Metadata = {
  title: "API Reference: OpenAI & Anthropic Endpoints",
  description: "Basktre API reference: OpenAI- and Anthropic-compatible streaming endpoints, auth headers, tool calling, fallbacks, limits and error formats.",
  alternates: { canonical: "/docs" }
};

const schema = {
  "@context": "https://schema.org",
  "@type": "TechArticle",
  "@id": "https://basktre.in/docs#main",
  url: "https://basktre.in/docs",
  headline: "Basktre API reference",
  description: metadata.description,
  inLanguage: "en",
  dateModified: "2026-12-21",
  author: { "@id": "https://basktre.in/#organization" },
  publisher: { "@id": "https://basktre.in/#organization" },
  isPartOf: { "@id": "https://basktre.in/#website" }
};

export default function PublicDocsPage() {
  return (
    <div className="mx-auto max-w-[1200px] px-6 lg:px-12 py-12">
      <JsonLd data={schema} />
      <DocsContent />
    </div>
  );
}
