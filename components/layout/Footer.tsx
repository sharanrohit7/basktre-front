import Image from "next/image";
import Link from "next/link";

const groups = [
  {
    title: "Product",
    links: [
      ["/llm-api-pricing", "Models and pricing"],
      ["/llm-api-cost-calculator", "Cost calculator"],
      ["/llm-router", "Automatic routing"],
      ["/unified-llm-api", "Unified API"],
      ["/docs", "API docs"],
      ["/docs/coding-agents", "Coding agents"],
      ["/changelog", "Changelog"]
    ]
  },
  {
    title: "Compare",
    links: [["/openrouter-alternative", "OpenRouter alternative"]]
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
      <div className="mx-auto grid max-w-[1120px] gap-10 px-6 py-14 md:grid-cols-[1.4fr_repeat(3,1fr)] lg:px-12">
        <div>
          <Link href="/" className="inline-flex items-center gap-2.5 text-[var(--text)]">
            <Image src="/basktre-logo.svg" width={24} height={24} alt="" />
            <span className="text-[17px] font-bold tracking-[-0.03em]">basktre</span>
          </Link>
          <p className="mt-3 max-w-[30ch] text-[14px] leading-6 text-[var(--text-2)]">
            One API for every major model, built for agents that call tools.
          </p>
          <a href="mailto:tech@basktre.in" className="mt-4 inline-block text-[14px] text-[var(--text-2)] hover:text-[var(--text)]">
            tech@basktre.in
          </a>
        </div>
        {groups.map((group) => (
          <div key={group.title}>
            <h2 className="text-[14px] font-semibold text-[var(--text)]">{group.title}</h2>
            <ul className="mt-3 space-y-2">
              {group.links.map(([href, label]) => (
                <li key={href}>
                  <Link href={href} className="text-[14px] text-[var(--text-2)] hover:text-[var(--text)]">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mx-auto flex max-w-[1120px] flex-wrap justify-between gap-2 border-t border-[var(--border)] px-6 py-5 text-[13px] text-[var(--text-3)] lg:px-12">
        <span>© 2026 Basktre. Operated by Microstack Labs.</span>
        <span>Basktre is in beta.</span>
      </div>
    </footer>
  );
}
