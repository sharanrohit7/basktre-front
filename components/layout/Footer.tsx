import Image from "next/image";
import Link from "next/link";
import { GUIDES } from "@/lib/guides";

const groups: { title: string; links: [string, string][] }[] = [
  {
    title: "Product",
    links: [
      ["/llm-api-pricing", "Models and pricing"],
      ["/llm-api-cost-calculator", "Cost calculator"],
      ["/byok-llm-gateway", "BYOK gateway"],
      ["/llm-router", "Routing and fallbacks"],
      ["/unified-llm-api", "Unified API"],
      ["/docs", "API docs"],
      ["/changelog", "Changelog"]
    ]
  },
  {
    title: "Guides",
    links: [...GUIDES.map((g): [string, string] => [`/guides/${g.slug}`, g.name]), ["/guides", "All guides"]]
  },
  {
    title: "India",
    links: [
      ["/upi-llm-api", "Pay with UPI"],
      ["/card-declined-fix", "Card declined fix"],
      ["/docs/billing", "Billing, fee and GST"]
    ]
  },
  {
    title: "Compare",
    links: [
      ["/openrouter-alternative", "OpenRouter alternative"],
      ["/litellm-alternative", "LiteLLM alternative"]
    ]
  },
  {
    title: "Company",
    links: [
      ["/about", "About"],
      ["/privacy/no-logging", "No-logging architecture"],
      ["/privacy", "Privacy policy"],
      ["/terms", "Terms of service"]
    ]
  }
];

export default function Footer() {
  return (
    <footer className="border-t border-[var(--border)] bg-[var(--surface-sunken)]">
      <div className="mx-auto grid max-w-[1120px] gap-10 px-6 py-14 sm:grid-cols-3 lg:grid-cols-[1.3fr_repeat(5,1fr)] lg:px-12">
        <div className="sm:col-span-3 lg:col-span-1">
          <Link href="/" className="inline-flex items-center gap-2.5 text-[var(--text)]">
            <Image src="/basktre-logo.svg" width={24} height={24} alt="" />
            <span className="text-[17px] font-bold tracking-[-0.03em]">basktre</span>
          </Link>
          <p className="mt-3 max-w-[30ch] text-[14px] leading-6 text-[var(--text-2)]">
            Streaming LLM gateway for coding agents and apps.
          </p>
          <a href="mailto:tech@basktre.in" className="mt-3 inline-block py-1 text-[14px] text-[var(--text-2)] hover:text-[var(--text)]">
            tech@basktre.in
          </a>
        </div>
        {groups.map((group) => (
          <nav key={group.title} aria-labelledby={`footer-${group.title}`}>
            <p id={`footer-${group.title}`} className="text-[14px] font-semibold text-[var(--text)]">
              {group.title}
            </p>
            <ul className="mt-2">
              {group.links.map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="inline-block py-1.5 text-[14px] text-[var(--text-2)] hover:text-[var(--text)]">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="mx-auto flex max-w-[1120px] flex-wrap justify-between gap-2 border-t border-[var(--border)] px-6 py-5 text-[13px] text-[var(--text-3)] lg:px-12">
        <span>© 2026 Basktre. Operated by Microstack Labs.</span>
        <span>Basktre is in beta.</span>
      </div>
    </footer>
  );
}
