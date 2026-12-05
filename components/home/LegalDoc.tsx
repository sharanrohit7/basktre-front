"use client";

import Link from "next/link";
import { useActiveSection } from "@/hooks/useActiveSection";

interface DocSection {
  id: string;
  title: string;
  body: string | string[];
}

export default function LegalDoc({ title, intro, sections }: { title: string; intro: string; sections: DocSection[] }) {
  const ids = sections.map((s) => s.id);
  const active = useActiveSection(ids);

  return (
    <div className="mx-auto grid max-w-[1120px] gap-12 px-6 py-12 lg:grid-cols-[220px_1fr] lg:gap-16 lg:px-12 lg:py-16">
      <aside className="hidden h-fit lg:sticky lg:top-24 lg:block">
        <div className="mb-3 text-[14px] font-semibold">On this page</div>
        <ul className="space-y-1">
          {sections.map((section) => (
            <li key={section.id}>
              <Link
                href={`#${section.id}`}
                className={`block border-l-2 py-1.5 pl-3 text-[14px] ${
                  active === section.id
                    ? "border-l-[var(--text)] font-medium text-[var(--text)]"
                    : "border-l-[var(--border)] text-[var(--text-3)] hover:text-[var(--text-2)]"
                }`}
              >
                {section.title}
              </Link>
            </li>
          ))}
        </ul>
      </aside>
      <main>
        <header className="mb-10 border-b border-[var(--border)] pb-8">
          <h1 className="mb-4 font-display text-[clamp(36px,5vw,52px)] leading-[1.05]">{title}</h1>
          <p className="max-w-[64ch] text-[17px] leading-[1.65] text-[var(--text-2)]">{intro}</p>
        </header>
        {sections.map((section) => (
          <section id={section.id} key={section.id} className="mb-11 max-w-[70ch] scroll-mt-24">
            <h2 className="mb-3 font-display text-[22px]">{section.title}</h2>
            {(Array.isArray(section.body) ? section.body : [section.body]).map((paragraph) => (
              <p key={paragraph} className="mb-3 text-[16px] leading-[1.75] text-[var(--text-2)] last:mb-0">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </main>
    </div>
  );
}
