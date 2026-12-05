"use client";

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

export default function Sidebar() {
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

  return (
    <>
      <aside
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          bottom: 0,
          width: "var(--sidebar-width)",
          background: "var(--sidebar-bg)",
          display: "flex",
          flexDirection: "column",
          zIndex: 50,
          borderRight: "1px solid var(--sidebar-border)"
        }}
      >
      {/* ─── Top: Logo + workspace ─── */}
      <div
        style={{
          padding: "20px 16px 12px",
          borderBottom: "1px solid var(--sidebar-border)"
        }}
      >
        {/* Logo */}
        <Link
          href="/dashboard"
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            textDecoration: "none",
            marginBottom: 16
          }}
        >
          <div
            style={{
              width: 24,
              height: 24,
              borderRadius: 6,
              background: "var(--sidebar-accent)",
              flexShrink: 0
            }}
          />
          <span
            style={{
              fontSize: 15,
              fontWeight: 600,
              color: "var(--sidebar-text-active)"
            }}
          >
            basktre
          </span>
        </Link>

        {/* Workspace switcher */}
        <div
          style={{
            fontSize: 10,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
            color: "rgba(255,255,255,0.45)",
            marginBottom: 6
          }}
        >
          Workspace
        </div>
        <div ref={wsWrapperRef} style={{ position: "relative" }}>
          <button
            type="button"
            onClick={() => setWsDropdownOpen(!wsDropdownOpen)}
            aria-label="Switch workspace"
            aria-expanded={wsDropdownOpen}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
              padding: "8px 10px",
              borderRadius: "var(--radius-sm)",
              border: "1px solid var(--sidebar-border)",
              background: "rgba(255,255,255,0.04)",
              color: "var(--sidebar-text)",
              fontSize: 13,
              cursor: "pointer",
              transition: "background 0.15s"
            }}
          >
            <span
              style={{
                display: "flex",
                alignItems: "center",
                gap: 5,
                minWidth: 0,
                flex: 1,
                textAlign: "left"
              }}
            >
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {activeWorkspace ? activeWorkspace.name : "No workspace"}
              </span>
              {activeWorkspace?.inference_mode && (
                <span
                  style={{
                    flexShrink: 0,
                    fontSize: 11.5,
                    color: "rgba(255,255,255,0.45)"
                  }}
                >
                  ({activeWorkspace.inference_mode})
                </span>
              )}
            </span>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" style={{ flexShrink: 0 }}>
              <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>

          {wsDropdownOpen && (
            <div
              style={{
                position: "absolute",
                top: "100%",
                left: 0,
                right: 0,
                marginTop: 4,
                background: "#2a2925",
                border: "1px solid var(--sidebar-border)",
                borderRadius: "var(--radius-sm)",
                overflow: "hidden",
                zIndex: 10,
                boxShadow: "var(--shadow-lg)"
              }}
            >
              <div style={{ maxHeight: 240, overflowY: "auto" }}>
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
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 8,
                        width: "100%",
                        padding: "8px 12px",
                        border: "none",
                        background: isActive ? "rgba(255,255,255,0.08)" : "transparent",
                        color: isActive ? "var(--sidebar-text-active)" : "var(--sidebar-text)",
                        fontSize: 13,
                        textAlign: "left",
                        cursor: "pointer",
                        transition: "background 0.15s"
                      }}
                      onMouseEnter={(e) => {
                        if (!isActive) {
                          e.currentTarget.style.background = "rgba(255,255,255,0.05)";
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isActive) {
                          e.currentTarget.style.background = "transparent";
                        }
                      }}
                    >
                      <span
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 5,
                          minWidth: 0,
                          flex: 1
                        }}
                      >
                        <span
                          style={{
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap"
                          }}
                        >
                          {ws.name}
                        </span>
                        {ws.inference_mode && (
                          <span
                            style={{
                              flexShrink: 0,
                              fontSize: 11.5,
                              color: "rgba(255,255,255,0.45)"
                            }}
                          >
                            ({ws.inference_mode})
                          </span>
                        )}
                      </span>
                      {isActive && (
                        <svg
                          width="13"
                          height="13"
                          viewBox="0 0 14 14"
                          fill="none"
                          style={{ flexShrink: 0, color: "var(--sidebar-accent)" }}
                        >
                          <path
                            d="M3 7.5L5.5 10L11 4.5"
                            stroke="currentColor"
                            strokeWidth="1.75"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                    </button>
                  );
                })}
                {workspaces.length === 0 && (
                  <div
                    style={{
                      padding: "12px",
                      color: "rgba(255,255,255,0.4)",
                      fontSize: 12,
                      textAlign: "center"
                    }}
                  >
                    No workspaces yet
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setWsDropdownOpen(false);
                  setShowCreateWs(true);
                }}
                style={{
                  display: "block",
                  width: "100%",
                  padding: "8px 12px",
                  border: "none",
                  borderTop: "1px solid var(--sidebar-border)",
                  background: "transparent",
                  color: "var(--sidebar-text)",
                  fontSize: 12.5,
                  fontWeight: 500,
                  textAlign: "left",
                  cursor: "pointer",
                  transition: "background 0.15s, color 0.15s"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "rgba(255,255,255,0.05)";
                  e.currentTarget.style.color = "var(--sidebar-text-active)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.color = "var(--sidebar-text)";
                }}
              >
                + New workspace
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ─── Nav links ─── */}
      <nav style={{ flex: 1, padding: "12px 8px", display: "flex", flexDirection: "column", gap: 2 }}>
        {navItems.map((item) => {
          const isActive =
            pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
          return (
            <Link
              key={item.key}
              href={item.href}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "9px 12px",
                borderRadius: "var(--radius-sm)",
                color: isActive ? "var(--sidebar-text-active)" : "var(--sidebar-text)",
                background: isActive ? "rgba(255,255,255,0.08)" : "transparent",
                fontSize: 13.5,
                fontWeight: isActive ? 500 : 400,
                textDecoration: "none",
                transition: "background 0.15s, color 0.15s"
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = "rgba(255,255,255,0.05)";
                  e.currentTarget.style.color = "var(--sidebar-text-active)";
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.color = "var(--sidebar-text)";
                }
              }}
            >
              {NAV_ICONS[item.icon] ?? DEFAULT_NAV_ICON}
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* ─── Bottom: User info + sign out ─── */}
      <div
        style={{
          padding: "12px 16px 16px",
          borderTop: "1px solid var(--sidebar-border)"
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
          {/* Avatar */}
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              background: "var(--sidebar-accent)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              fontSize: 13,
              fontWeight: 600,
              flexShrink: 0
            }}
          >
            {user?.name?.charAt(0)?.toUpperCase() ?? user?.email?.charAt(0)?.toUpperCase() ?? "?"}
          </div>
          <div style={{ overflow: "hidden", flex: 1 }}>
            <div
              style={{
                fontSize: 13,
                fontWeight: 500,
                color: "var(--sidebar-text-active)",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis"
              }}
            >
              {user?.name ?? "User"}
            </div>
            <div
              style={{
                fontSize: 11,
                color: "var(--sidebar-text)",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis"
              }}
            >
              {user?.email ?? ""}
            </div>
          </div>
        </div>
        <button
          onClick={logout}
          style={{
            width: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            padding: "7px 12px",
            borderRadius: "var(--radius-sm)",
            border: "1px solid var(--sidebar-border)",
            background: "transparent",
            color: "var(--sidebar-text)",
            fontSize: 12,
            cursor: "pointer",
            transition: "background 0.15s, color 0.15s"
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(220,38,38,0.1)";
            e.currentTarget.style.color = "#f87171";
            e.currentTarget.style.borderColor = "rgba(220,38,38,0.2)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = "var(--sidebar-text)";
            e.currentTarget.style.borderColor = "var(--sidebar-border)";
          }}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path
              d="M5 12H3a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1h2M9.5 10l3-3-3-3M12.5 7H5"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Sign out
        </button>
      </div>
      </aside>
      <CreateWorkspaceModal open={showCreateWs} onClose={() => setShowCreateWs(false)} />
    </>
  );
}
