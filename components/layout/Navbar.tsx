"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth";

const links = [
  { href: "/llm-api-pricing", label: "Models", always: true },
  { href: "/llm-router", label: "Routing", always: false },
  { href: "/llm-api-cost-calculator", label: "Calculator", always: false },
  { href: "/docs", label: "Docs", always: true }
];

export default function Navbar() {
  const auth = useAuthSafe();
  const pathname = usePathname();

  return (
    <nav className="sticky left-0 right-0 top-0 z-[100] border-b border-[var(--border)] bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between px-4 sm:px-6 lg:px-12">
        {/* Signed-in users stay in their dashboard context. */}
        <Link href={auth?.isAuthenticated ? "/dashboard" : "/"} className="flex items-center gap-2.5 text-[var(--text)]">
          <Image src="/basktre-logo.svg" width={26} height={26} alt="" priority />
          <span className="text-[18px] font-bold tracking-[-0.03em]">basktre</span>
          <span className="hidden rounded-full border border-[var(--border)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-3)] sm:inline">
            Beta
          </span>
        </Link>
        <div className="flex items-center gap-1 text-[15px] sm:gap-2">
          {links.map((link) => {
            const active = pathname === link.href || pathname?.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`${link.always ? "inline-flex" : "hidden md:inline-flex"} rounded-md px-3 py-2 transition-colors ${
                  active ? "font-medium text-[var(--text)]" : "text-[var(--text-2)] hover:text-[var(--text)]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          {auth?.isAuthenticated ? (
            <Link href="/dashboard" className="btn-primary ml-2 !px-4 !py-2">
              Dashboard
            </Link>
          ) : (
            <Link href="/#start-building" className="btn-primary ml-2 !px-4 !py-2">
              Get an API key
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}

/**
 * Safe wrapper that returns null if AuthProvider is not mounted.
 * This allows Navbar to work on pages that don't have AuthProvider.
 */
function useAuthSafe() {
  try {
    return useAuth();
  } catch {
    return null;
  }
}
