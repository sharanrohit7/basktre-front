import Link from "next/link";
import JsonLd from "./JsonLd";
import { RichText, plain } from "./RichText";
import { siteConfig } from "@/config/site";

export type Faq = { question: string; answer: string };
export type Crumb = { name: string; path: string };
export type HowTo = { name: string; steps: { name: string; text: string }[] };

export function SeoPage({
  path,
  title,
  intro,
  children,
  faqs = [],
  schemaType = "TechArticle",
  wide = false,
  parents = [],
  howTo,
  updated
}: {
  path: string;
  title: string;
  /** Direct answer under the H1. `backticks` render as code. */
  intro: string;
  children: React.ReactNode;
  faqs?: Faq[];
  schemaType?: "TechArticle" | "WebApplication";
  /** Use the full content width, for tools such as the calculator. */
  wide?: boolean;
  /** Breadcrumbs between Home and this page. */
  parents?: Crumb[];
  howTo?: HowTo;
  /** ISO date the content was last reviewed. */
  updated?: string;
}) {
  const base = siteConfig.url;
  const url = `${base}${path}`;
  const crumbs: Crumb[] = [{ name: "Home", path: "" }, ...parents, { name: title, path }];
  const description = plain(intro);
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: `${base}${c.path}` }))
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": schemaType,
          "@id": `${url}#main`,
          url,
          name: title,
          ...(schemaType === "TechArticle"
            ? {
                headline: title,
                description,
                inLanguage: "en",
                ...(updated ? { dateModified: updated } : {}),
                author: { "@id": `${base}/#organization` },
                publisher: { "@id": `${base}/#organization` },
                isPartOf: { "@id": `${base}/#website` }
              }
            : { description, applicationCategory: "DeveloperApplication", operatingSystem: "Web", provider: { "@id": `${base}/#organization` } })
        }}
      />
      {howTo && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "HowTo",
            name: howTo.name,
            description,
            step: howTo.steps.map((s, i) => ({ "@type": "HowToStep", position: i + 1, name: s.name, text: plain(s.text) }))
          }}
        />
      )}
      {faqs.length > 0 && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((faq) => ({ "@type": "Question", name: faq.question, acceptedAnswer: { "@type": "Answer", text: plain(faq.answer) } }))
          }}
        />
      )}

      <article className="mx-auto max-w-[1120px] px-6 pb-20 pt-12 lg:px-12 lg:pt-16">
        <nav aria-label="Breadcrumb" className="text-[14px] text-[var(--text-3)]">
          <ol className="flex flex-wrap items-center">
            {crumbs.slice(0, -1).map((c) => (
              <li key={c.path} className="flex items-center">
                <Link href={c.path || "/"} className="py-1 hover:text-[var(--text)]">{c.name}</Link>
                <span aria-hidden="true" className="mx-2">/</span>
              </li>
            ))}
            <li aria-current="page" className="text-[var(--text-2)]">{title}</li>
          </ol>
        </nav>
        <header className="mt-6 max-w-[820px]">
          <h1 className="font-display text-[clamp(34px,5vw,56px)] leading-[1.04] tracking-[-0.035em]">{title}</h1>
          <p className="seo-content mt-5 max-w-[64ch] text-[18px] leading-[1.65] text-[var(--text-2)]">
            <RichText text={intro} />
          </p>
          {updated && <p className="mt-3 text-[13px] text-[var(--text-3)]">Last reviewed {updated}</p>}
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
                  <p className="seo-content mt-3 max-w-[64ch] leading-7 text-[var(--text-2)]">
                    <RichText text={faq.answer} />
                  </p>
                </details>
              ))}
            </div>
          </section>
        )}

        <section className="mt-20 grid items-center gap-6 rounded-[var(--radius-lg)] bg-[var(--ink)] p-8 text-white lg:grid-cols-[1fr_auto] lg:p-12">
          <div>
            <h2 className="font-display text-[clamp(26px,3vw,34px)] leading-[1.1]">Start with $1 of free credit</h2>
            <p className="mt-2 text-white/70">
              No card needed for eligible new accounts. Or bring your own keys and pay Basktre $0.
            </p>
          </div>
          <Link href="/#start-building" className="inline-flex items-center justify-center rounded-[var(--radius-md)] bg-white px-5 py-3 font-semibold text-[var(--ink)] hover:bg-white/90">
            Get an API key
          </Link>
        </section>
      </article>
    </>
  );
}
