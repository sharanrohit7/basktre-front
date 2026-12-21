import Link from "next/link";
import JsonLd from "@/components/seo/JsonLd";
import { DOC_NAV_ITEMS } from "./docsNav";

export function DocPageLayout({
  path,
  title,
  intro,
  children,
}: {
  path: string;
  title: string;
  intro: string;
  children: React.ReactNode;
}) {
  const url = `https://basktre.in${path}`;
  const groups: Array<"Start" | "Platform" | "Reference"> = ["Start", "Platform", "Reference"];

  const nav = (
    <>
      {groups.map((group) => (
        <div key={group}>
          <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-[0.06em] text-[var(--text-3)]">
            {group}
          </p>
          <nav aria-label={`${group} documentation`} className="space-y-1">
            {DOC_NAV_ITEMS.filter((item) => item.group === group).map((item) => {
              const active = path === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`block rounded-[var(--radius-sm)] px-2.5 py-2 text-[14px] transition-colors ${
                    active
                      ? "bg-[var(--accent-light)] font-medium text-[var(--accent)]"
                      : "text-[var(--text-2)] hover:bg-[var(--off-white)] hover:text-[var(--text)]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      ))}
      <div className="border-t border-[var(--border)] pt-4 px-2">
        <a
          href="/llms.txt"
          className="text-xs font-mono text-[var(--text-3)] hover:text-[var(--text)]"
        >
          /llms.txt
        </a>
      </div>
    </>
  );

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "https://basktre.in" },
            { "@type": "ListItem", position: 2, name: "Docs", item: "https://basktre.in/docs" },
            ...(path !== "/docs" ? [{ "@type": "ListItem", position: 3, name: title, item: url }] : [])
          ]
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "TechArticle",
          "@id": `${url}#main`,
          url,
          name: title,
          headline: title,
          description: intro,
          inLanguage: "en",
          author: { "@id": "https://basktre.in/#organization" },
          publisher: { "@id": "https://basktre.in/#organization" },
          isPartOf: { "@id": "https://basktre.in/#website" }
        }}
      />

      <div className="mx-auto max-w-[1120px] px-4 py-10 sm:px-6 lg:px-12 lg:py-14">
        <div className="flex flex-col gap-10 lg:flex-row">
          <details className="rounded-[var(--radius-lg)] border border-[var(--border)] p-3 lg:hidden">
            <summary className="cursor-pointer px-2 py-1 text-[14px] font-semibold">Docs menu</summary>
            <div className="mt-3 space-y-6">{nav}</div>
          </details>
          <aside className="hidden shrink-0 lg:block lg:w-[228px]">
            <div className="sticky top-24 space-y-6">{nav}</div>
          </aside>

          <article className="min-w-0 flex-1">
            <nav aria-label="Breadcrumb" className="text-[14px] text-[var(--text-3)]">
              <Link href="/" className="hover:text-[var(--text)]">Home</Link>
              <span aria-hidden="true" className="mx-2">/</span>
              <Link href="/docs" className="hover:text-[var(--text)]">Docs</Link>
              {path !== "/docs" && (
                <>
                  <span aria-hidden="true" className="mx-2">/</span>
                  <span className="text-[var(--text-2)]">{title}</span>
                </>
              )}
            </nav>

            <header className="mt-5 max-w-[820px]">
              <h1 className="font-display text-[clamp(30px,4vw,44px)] leading-[1.08] tracking-[-0.03em]">
                {title}
              </h1>
              <p className="mt-4 max-w-[66ch] text-[17px] leading-[1.65] text-[var(--text-2)]">
                {intro}
              </p>
            </header>

            <div className="seo-content mt-10 max-w-[820px]">{children}</div>
          </article>
        </div>
      </div>
    </>
  );
}
