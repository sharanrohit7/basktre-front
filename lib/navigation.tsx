"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getNavigation } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { NavigationItem } from "@/types";

/**
 * Shown only while there is no workspace or when the navigation request
 * fails, so the dashboard stays usable. The real sidebar comes from the
 * backend's navigation_items table (GET /workspace/:id/navigation).
 */
const MINIMAL_NAVIGATION: NavigationItem[] = [
  { key: "dashboard", label: "Dashboard", href: "/dashboard", icon: "dashboard", section: "main", sort_order: 10 },
  { key: "settings", label: "Settings", href: "/dashboard/settings", icon: "settings", section: "main", sort_order: 50 },
  { key: "docs", label: "API Docs", href: "/docs", icon: "docs", section: "main", sort_order: 60 }
];

type NavigationState = {
  items: NavigationItem[];
  /** True once the backend list for the active workspace has loaded. */
  fromBackend: boolean;
  loading: boolean;
};

const NavigationContext = createContext<NavigationState>({ items: MINIMAL_NAVIGATION, fromBackend: false, loading: false });

export function NavigationProvider({ children }: { children: React.ReactNode }) {
  const { token, activeWorkspace } = useAuth();
  const workspaceId = activeWorkspace?.id ?? null;
  const [state, setState] = useState<NavigationState>({ items: MINIMAL_NAVIGATION, fromBackend: false, loading: false });

  useEffect(() => {
    if (!token || !workspaceId) {
      setState({ items: MINIMAL_NAVIGATION, fromBackend: false, loading: false });
      return;
    }
    let cancelled = false;
    // Keep the previous items while loading so the sidebar does not flash.
    setState((current) => ({ ...current, fromBackend: false, loading: true }));
    getNavigation(token, workspaceId)
      .then((res) => {
        if (cancelled) return;
        const items = [...(res.data?.items ?? [])].sort((a, b) => a.sort_order - b.sort_order);
        setState({ items, fromBackend: true, loading: false });
      })
      .catch((err) => {
        if (cancelled) return;
        if (process.env.NODE_ENV === "development") {
          console.warn("[basktre:nav] Failed to load navigation:", err);
        }
        setState({ items: MINIMAL_NAVIGATION, fromBackend: false, loading: false });
      });
    return () => {
      cancelled = true;
    };
  }, [token, workspaceId]);

  const value = useMemo(() => state, [state]);
  return <NavigationContext.Provider value={value}>{children}</NavigationContext.Provider>;
}

export function useNavigation(): NavigationState {
  return useContext(NavigationContext);
}

/**
 * Whether a dashboard path is reachable with these items. /dashboard itself
 * is always allowed; any other /dashboard path needs an item whose href is
 * that path or a parent of it.
 */
export function isDashboardPathAllowed(pathname: string, items: NavigationItem[]): boolean {
  if (!pathname.startsWith("/dashboard") || pathname === "/dashboard") return true;
  return items.some((item) => item.href !== "/dashboard" && (pathname === item.href || pathname.startsWith(`${item.href}/`)));
}
