"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/lib/auth";
import { useNavigation } from "@/lib/navigation";
import type { Workspace } from "@/types";
import CreateWorkspaceModal from "@/components/dashboard/CreateWorkspaceModal";

/**
 * Icons for the navigation items the backend returns (navigation_items.icon).
 * An unknown icon name falls back to a dot, so a new item never breaks the
 * sidebar.
 */
const NAV_ICONS: Record<string, React.ReactNode> = {
  dashboard: (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <rect x="2" y="2" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <rect x="10" y="2" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <rect x="2" y="10" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <rect x="10" y="10" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  ),
  key: (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <path
        d="M11.5 7.5a4 4 0 1 0-3 3.87V13h2v2h2v-2h1v-2h-3V11.37a4 4 0 0 0 1-3.87z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="8.5" cy="7.5" r="1" fill="currentColor" />
    </svg>
  ),
  provider_key: (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <rect x="2.5" y="8" width="13" height="7.5" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M5.5 8V5.5a3.5 3.5 0 0 1 7 0V8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="9" cy="11.75" r="1" fill="currentColor" />
    </svg>
  ),
  wallet: (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <rect x="2" y="4" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <path d="M12 9h1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M5 4v10" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  ),
  settings: (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <circle cx="9" cy="9" r="2.5" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M9 2v1.5M9 14.5V16M16 9h-1.5M3.5 9H2M14.07 3.93l-1.06 1.06M4.99 13.01l-1.06 1.06M14.07 14.07l-1.06-1.06M4.99 4.99L3.93 3.93"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  ),
  docs: (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <path
        d="M3 4.5A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5v9a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 3 13.5v-9z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path d="M7 7h4M7 10h4M7 13h2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M3 6h12" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  )
};

const DEFAULT_NAV_ICON = (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
    <circle cx="9" cy="9" r="2.5" fill="currentColor" />
  </svg>
);

export default function Sidebar({ mobileOpen = false, onNavigate }: { mobileOpen?: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  const { user, workspaces, activeWorkspace, setActiveWorkspace, logout } = useAuth();
  const { items: navItems } = useNavigation();
  const [wsDropdownOpen, setWsDropdownOpen] = useState(false);
  const [showCreateWs, setShowCreateWs] = useState(false);
  const wsWrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!wsDropdownOpen) return;

    function handleMouseDown(e: MouseEvent) {
      if (wsWrapperRef.current && !wsWrapperRef.current.contains(e.target as Node)) {
        setWsDropdownOpen(false);
      }
    }

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setWsDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleMouseDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleMouseDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [wsDropdownOpen]);

  const initial = user?.name?.charAt(0)?.toUpperCase() ?? user?.email?.charAt(0)?.toUpperCase() ?? "?";

  return (
    <>
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[var(--sidebar-width)] flex-col border-r border-[var(--sidebar-border)] bg-[var(--sidebar-bg)] transition-transform lg:translate-x-0 ${
          mobileOpen ? "translate-x-0 shadow-[var(--shadow-xl)]" : "-translate-x-full"
        }`}
        aria-label="Dashboard"
      >
        {/* Logo + workspace */}
        <div className="px-4 pb-4 pt-5">
          <Link href="/dashboard" className="mb-5 flex items-center gap-2.5 px-1 text-[var(--text)]" onClick={onNavigate}>
            <Image src="/basktre-logo.svg" width={24} height={24} alt="" />
            <span className="text-[17px] font-bold tracking-[-0.03em]">basktre</span>
          </Link>

          <div ref={wsWrapperRef} className="relative">
            <button
              type="button"
              onClick={() => setWsDropdownOpen(!wsDropdownOpen)}
              aria-label="Switch workspace"
              aria-expanded={wsDropdownOpen}
              className="flex w-full items-center gap-2.5 rounded-[var(--radius-md)] border border-[var(--border)] bg-white px-2.5 py-2 text-left shadow-[var(--shadow-sm)] hover:border-[var(--border-dark)]"
            >
              <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md bg-[var(--accent-light)] text-[13px] font-semibold text-[var(--accent)]">
                {activeWorkspace?.name?.charAt(0)?.toUpperCase() ?? "?"}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-medium text-[var(--text)]">
                  {activeWorkspace ? activeWorkspace.name : "No workspace"}
                </span>
                {activeWorkspace?.inference_mode && (
                  <span className="block truncate text-[12px] text-[var(--text-3)]">{activeWorkspace.inference_mode}</span>
                )}
              </span>
              <svg width="14" height="14" viewBox="0 0 12 12" fill="none" className="flex-shrink-0 text-[var(--text-3)]" aria-hidden="true">
                <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>

            {wsDropdownOpen && (
              <div className="absolute left-0 right-0 top-full z-10 mt-1.5 overflow-hidden rounded-[var(--radius-md)] border border-[var(--border)] bg-white shadow-[var(--shadow-lg)]">
                <div className="max-h-60 overflow-y-auto py-1">
                  {workspaces.map((ws: Workspace) => {
                    const isActive = activeWorkspace?.id === ws.id;
                    return (
                      <button
                        key={ws.id}
                        type="button"
                        onClick={() => {
                          setActiveWorkspace(ws);
                          setWsDropdownOpen(false);
                        }}
                        className={`flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-[14px] ${
                          isActive ? "bg-[var(--surface-hover)] font-medium text-[var(--text)]" : "text-[var(--text-2)] hover:bg-[var(--surface-hover)]"
                        }`}
                      >
                        <span className="flex min-w-0 flex-1 items-baseline gap-1.5">
                          <span className="truncate">{ws.name}</span>
                          {ws.inference_mode && <span className="flex-shrink-0 text-[12px] text-[var(--text-3)]">{ws.inference_mode}</span>}
                        </span>
                        {isActive && (
                          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="flex-shrink-0 text-[var(--accent)]" aria-hidden="true">
                            <path d="M3 7.5L5.5 10L11 4.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        )}
                      </button>
                    );
                  })}
                  {workspaces.length === 0 && <div className="px-3 py-3 text-center text-[13px] text-[var(--text-3)]">No workspaces yet</div>}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setWsDropdownOpen(false);
                    setShowCreateWs(true);
                  }}
                  className="block w-full border-t border-[var(--border)] px-3 py-2.5 text-left text-[14px] font-medium text-[var(--accent)] hover:bg-[var(--accent-light)]"
                >
                  New workspace
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Nav links */}
        <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-3 py-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.key}
                href={item.href}
                onClick={onNavigate}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center gap-2.5 rounded-[var(--radius-sm)] px-3 py-2 text-[14px] transition-colors ${
                  isActive
                    ? "bg-white font-medium text-[var(--text)] shadow-[inset_2px_0_0_var(--text),var(--shadow-sm)]"
                    : "text-[var(--sidebar-text)] hover:bg-white/70 hover:text-[var(--text)]"
                }`}
              >
                <span className={isActive ? "text-[var(--text)]" : "text-[var(--text-3)]"}>{NAV_ICONS[item.icon] ?? DEFAULT_NAV_ICON}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* User + sign out */}
        <div className="border-t border-[var(--sidebar-border)] px-4 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-[var(--ink)] text-[13px] font-semibold text-white">
              {initial}
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[14px] font-medium text-[var(--text)]">{user?.name ?? "User"}</div>
              <div className="truncate text-[12px] text-[var(--text-3)]">{user?.email ?? ""}</div>
            </div>
            <button
              onClick={logout}
              aria-label="Sign out"
              title="Sign out"
              className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md text-[var(--text-3)] hover:bg-[var(--danger-light)] hover:text-[var(--danger)]"
            >
              <svg width="16" height="16" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M5 12H3a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1h2M9.5 10l3-3-3-3M12.5 7H5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>
      </aside>
      <CreateWorkspaceModal open={showCreateWs} onClose={() => setShowCreateWs(false)} />
    </>
  );
}
