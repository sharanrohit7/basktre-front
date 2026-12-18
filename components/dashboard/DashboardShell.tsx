"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { NavigationProvider, isDashboardPathAllowed, useNavigation } from "@/lib/navigation";
import Sidebar from "@/components/layout/Sidebar";

export default function DashboardShell({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [navOpen, setNavOpen] = useState(false);

  // Close the mobile menu whenever the page changes.
  useEffect(() => {
    setNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) router.replace("/");
  }, [isLoading, isAuthenticated, router]);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center" role="status" aria-label="Loading">
        <span className="spinner" />
      </div>
    );
  }
  if (!isAuthenticated) return null;

  return (
    <NavigationProvider>
      <div className="min-h-screen">
        <Sidebar mobileOpen={navOpen} onNavigate={() => setNavOpen(false)} />
        {navOpen && (
          <button
            aria-label="Close menu"
            className="fixed inset-0 z-40 bg-[rgba(28,30,36,0.3)] lg:hidden"
            onClick={() => setNavOpen(false)}
          />
        )}

        {/* Small screens: top bar with the menu button */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[var(--border)] bg-white/90 px-4 backdrop-blur-md lg:hidden">
          <span className="flex items-center gap-2 font-bold tracking-[-0.03em]">
            <Image src="/basktre-logo.svg" width={22} height={22} alt="" />
            basktre
          </span>
          <button
            onClick={() => setNavOpen(true)}
            aria-label="Open menu"
            aria-expanded={navOpen}
            className="flex h-9 w-9 items-center justify-center rounded-md border border-[var(--border)]"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M2 4h12M2 8h12M2 12h12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </header>

        <main className="min-h-screen bg-[var(--bg)] px-4 py-6 sm:px-6 lg:ml-[var(--sidebar-width)] lg:px-10 lg:py-8">
          <div className="mx-auto max-w-[1180px]">
            <NavigationGuard>{children}</NavigationGuard>
          </div>
        </main>
      </div>
    </NavigationProvider>
  );
}

/**
 * Sends the user to /dashboard when the current page is not in the
 * workspace's navigation (e.g. /dashboard/wallet in a BYOK workspace). It acts
 * only on a list loaded from the backend, never on the fallback list.
 */
function NavigationGuard({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { items, fromBackend } = useNavigation();
  const allowed = !fromBackend || isDashboardPathAllowed(pathname, items);

  useEffect(() => {
    if (!allowed) router.replace("/dashboard");
  }, [allowed, router]);

  if (!allowed) return null;
  return <>{children}</>;
}
