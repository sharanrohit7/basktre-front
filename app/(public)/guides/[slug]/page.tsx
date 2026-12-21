import type { Metadata } from "next";
import { Fragment } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SeoPage } from "@/components/seo/SeoPage";
import { RichText } from "@/components/seo/RichText";
import { GUIDES, getGuide } from "@/lib/guides";

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return {};
  return {
    title: guide.metaTitle,
    description: guide.description,
    alternates: { canonical: `/guides/${guide.slug}` },
    openGraph: { title: guide.metaTitle, description: guide.description, url: `/guides/${guide.slug}`, type: "article" }
  };
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();
  const others = GUIDES.filter((g) => g.slug !== guide.slug);

  return (
    <SeoPage
      path={`/guides/${guide.slug}`}
      title={guide.title}
      intro={guide.intro}
      faqs={guide.faqs}
      parents={[{ name: "Guides", path: "/guides" }]}
      howTo={{ name: guide.title, steps: guide.steps }}
      updated={guide.updated}
    >
      <dl className="not-prose grid gap-4 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface-sunken)] p-5 text-[15px] sm:grid-cols-3">
        <div>
          <dt className="text-[13px] text-[var(--text-3)]">Base URL</dt>
          <dd className="mt-1 break-all font-mono text-[14px]">{guide.baseUrl}</dd>
        </div>
        <div>
          <dt className="text-[13px] text-[var(--text-3)]">Endpoint</dt>
          <dd className="mt-1 font-mono text-[14px]">{guide.endpoint}</dd>
        </div>
        <div>
          <dt className="text-[13px] text-[var(--text-3)]">Status</dt>
          <dd className="mt-1 font-medium text-[var(--success)]">Tested, {guide.tested}</dd>
        </div>
      </dl>

      <h2>How do I set up {guide.name} with Basktre?</h2>
      <p className="answer">
        It takes {guide.steps.length} steps: create a key, point {guide.name} at <code>{guide.baseUrl}</code>, and start
        it. Every request streams through Basktre to the provider, and nothing in the prompt or the response is stored.
        You can use a managed workspace with $1 of free credit, or a BYOK workspace at $0.
      </p>
      <ol className="guide-steps">
        {guide.steps.map((step) => (
          <li key={step.name}>
            <h3 className="font-semibold text-[var(--text)]">{step.name}</h3>
            <p className="mt-1 text-[var(--text-2)]">
              <RichText text={step.text} />
            </p>
            {step.code && <pre tabIndex={0}>{step.code}</pre>}
          </li>
        ))}
      </ol>

      {guide.sections.map((section) => (
        <Fragment key={section.heading}>
          <h2>{section.heading}</h2>
          <p className="answer">
            <RichText text={section.answer} />
          </p>
          {section.code && <pre>{section.code}</pre>}
        </Fragment>
      ))}

      <h2>Other agent guides</h2>
      <ul>
        {others.map((g) => (
          <li key={g.slug}>
            <Link href={`/guides/${g.slug}`}>{g.title}</Link>
          </li>
        ))}
        <li>
          <Link href="/docs">API reference</Link> and <Link href="/llm-api-pricing">live model prices</Link>
        </li>
      </ul>
    </SeoPage>
  );
}
