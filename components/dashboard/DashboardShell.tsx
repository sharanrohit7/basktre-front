"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { NavigationProvider, isDashboardPathAllowed, useNavigation } from "@/lib/navigation";
import Sidebar from "@/components/layout/Sidebar";

export default function DashboardShell({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) router.replace("/");
  }, [isLoading, isAuthenticated, router]);

  if (isLoading) {
    return <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", color: "var(--text-3)", fontSize: 14 }}><span className="spinner" /></div>;
  }
  if (!isAuthenticated) return null;

  return (
    <NavigationProvider>
      <div style={{ display: "flex", minHeight: "100vh" }}>
        <Sidebar />
        <main style={{ flex: 1, marginLeft: "var(--sidebar-width)", padding: "32px 40px", minHeight: "100vh", background: "var(--bg)" }}>
          <NavigationGuard>{children}</NavigationGuard>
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
