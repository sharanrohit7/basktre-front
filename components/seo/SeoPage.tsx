import Link from "next/link";
import JsonLd from "./JsonLd";

export type Faq = { question: string; answer: string };

export function SeoPage({
  path,
  title,
  intro,
  children,
  faqs = [],
  schemaType = "TechArticle",
  wide = false
}: {
  path: string;
  title: string;
  intro: string;
  children: React.ReactNode;
  faqs?: Faq[];
  schemaType?: "TechArticle" | "WebApplication";
  /** Use the full content width, for tools such as the calculator. */
  wide?: boolean;
}) {
  const url = `https://basktre.in${path}`;
  return (
    <>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: "https://basktre.in" }, { "@type": "ListItem", position: 2, name: title, item: url }] }} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": schemaType,
          "@id": `${url}#main`,
          url,
          name: title,
          ...(schemaType === "TechArticle"
            ? { headline: title, description: intro, inLanguage: "en", author: { "@id": "https://basktre.in/#organization" }, publisher: { "@id": "https://basktre.in/#organization" }, isPartOf: { "@id": "https://basktre.in/#website" } }
            : { description: intro, applicationCategory: "DeveloperApplication", operatingSystem: "Web", provider: { "@id": "https://basktre.in/#organization" } })
        }}
      />
      {faqs.length > 0 && (
        <JsonLd data={{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map((faq) => ({ "@type": "Question", name: faq.question, acceptedAnswer: { "@type": "Answer", text: faq.answer } })) }} />
      )}

      <article className="mx-auto max-w-[1120px] px-6 pb-20 pt-12 lg:px-12 lg:pt-16">
        <nav aria-label="Breadcrumb" className="text-[14px] text-[var(--text-3)]">
          <Link href="/" className="hover:text-[var(--text)]">Home</Link>
          <span aria-hidden="true" className="mx-2">/</span>
          <span className="text-[var(--text-2)]">{title}</span>
        </nav>
        <header className="mt-6 max-w-[820px]">
          <h1 className="font-display text-[clamp(36px,5vw,56px)] leading-[1.04] tracking-[-0.035em]">{title}</h1>
          <p className="mt-5 max-w-[64ch] text-[18px] leading-[1.65] text-[var(--text-2)]">{intro}</p>
        </header>

        <div className={`seo-content mt-12 ${wide ? "" : "max-w-[820px]"}`}>{children}</div>

        {faqs.length > 0 && (
          <section className="mt-20 max-w-[820px]" aria-labelledby="faq-heading">
            <h2 id="faq-heading" className="font-display text-[clamp(26px,3vw,34px)]">Questions</h2>
            <div className="mt-6 divide-y divide-[var(--border)] border-y border-[var(--border)]">
              {faqs.map((faq) => (
                <details key={faq.question} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium [&::-webkit-details-marker]:hidden">
                    {faq.question}
                    <span aria-hidden="true" className="text-[var(--text-3)] transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 max-w-[64ch] leading-7 text-[var(--text-2)]">{faq.answer}</p>
                </details>
              ))}
            </div>
          </section>
        )}

        <section className="mt-20 grid items-center gap-6 rounded-[var(--radius-lg)] bg-[var(--ink)] p-8 text-white lg:grid-cols-[1fr_auto] lg:p-12">
          <div>
            <h2 className="font-display text-[clamp(26px,3vw,34px)] leading-[1.1]">Start with $1 of free credit</h2>
            <p className="mt-2 text-white/70">No card needed. One key for every model, at listed prices with no markup.</p>
          </div>
          <Link href="/#start-building" className="inline-flex items-center justify-center rounded-[var(--radius-md)] bg-white px-5 py-3 font-semibold text-[var(--ink)] hover:bg-white/90">
            Get an API key
          </Link>
        </section>
      </article>
    </>
  );
}
