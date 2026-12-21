"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth";
import GetKeyButton from "@/components/auth/GetKeyButton";

/** `show` is the breakpoint from which a link appears; Docs is always visible. */
const links = [
  { href: "/guides", label: "Guides", show: "hidden sm:inline-flex" },
  { href: "/llm-api-pricing", label: "Models", show: "hidden sm:inline-flex" },
  { href: "/byok-llm-gateway", label: "BYOK", show: "hidden md:inline-flex" },
  { href: "/upi-llm-api", label: "UPI", show: "hidden lg:inline-flex" },
  { href: "/docs", label: "Docs", show: "inline-flex" }
];

export default function Navbar() {
  const auth = useAuthSafe();
  const pathname = usePathname();

  return (
    <nav aria-label="Main" className="sticky left-0 right-0 top-0 z-[100] border-b border-[var(--border)] bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1120px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-12">
        {/* Signed-in users stay in their dashboard context. */}
        <Link href={auth?.isAuthenticated ? "/dashboard" : "/"} className="flex flex-shrink-0 items-center gap-2.5 text-[var(--text)]">
          <Image src="/basktre-logo.svg" width={26} height={26} alt="" priority />
          <span className="text-[18px] font-bold tracking-[-0.03em]">basktre</span>
          <span className="hidden rounded-full border border-[var(--border)] px-2 py-0.5 text-[11px] font-medium text-[var(--text-3)] sm:inline">
            Beta
          </span>
        </Link>
        <div className="flex min-w-0 items-center gap-0 text-[15px] sm:gap-1">
          {links.map((link) => {
            const active = pathname === link.href || pathname?.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`${link.show} rounded-md px-2 py-2 transition-colors sm:px-2.5 lg:px-3 ${
                  active ? "font-medium text-[var(--text)]" : "text-[var(--text-2)] hover:text-[var(--text)]"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
          {auth?.isAuthenticated ? (
            <Link href="/dashboard" className="btn-primary ml-1 whitespace-nowrap !px-4 !py-2 sm:ml-2">
              Dashboard
            </Link>
          ) : (
            <div className="ml-1 flex flex-shrink-0 items-center gap-1 sm:ml-2">
              <GetKeyButton mode="signin" variant="ghost" size="sm" label="Sign in" className="!px-2.5" />
              <GetKeyButton mode="signup" size="sm" label="Get an API key" mobileLabel="Get a key" />
            </div>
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
