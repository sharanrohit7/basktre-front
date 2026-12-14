export interface DocNavItem {
  href: string;
  label: string;
  group: "Start" | "Platform" | "Reference";
  summary: string;
}

export const DOC_NAV_ITEMS: DocNavItem[] = [
  {
    href: "/docs/quickstart",
    label: "Quickstart",
    group: "Start",
    summary: "Create a workspace key and send your first streaming request in Python, TypeScript, or curl."
  },
  {
    href: "/docs/coding-agents",
    label: "Coding agents",
    group: "Start",
    summary: "Configure Claude Code, Codex CLI, OpenCode, Roo Code, Aider, and Cline."
  },
  {
    href: "/docs",
    label: "API reference",
    group: "Reference",
    summary: "Interactive endpoint reference for /v1/* compatible routes, /api/v1/* native routes, and error formats."
  },
  {
    href: "/docs/rate-limits",
    label: "Rate limits",
    group: "Platform",
    summary: "Gateway IP limits, workspace RPM, concurrent streams, prompt memory, and monthly token caps."
  },
  {
    href: "/docs/billing",
    label: "Billing, fee & GST",
    group: "Platform",
    summary: "Prepaid USD wallets, INR top-ups with 4% platform fee + 18% GST, wallet holds, and settlement."
  },
  {
    href: "/docs/interrupted-streams",
    label: "Interrupted streams",
    group: "Platform",
    summary: "Exact billing rules for disconnects, timeouts, provider failures, and empty streams."
  },
  {
    href: "/docs/fallback",
    label: "Fallback",
    group: "Platform",
    summary: "Workspace model fallback chains, commit points, credential retries, and routing headers."
  },
  {
    href: "/docs/byok",
    label: "BYOK",
    group: "Platform",
    summary: "Encrypted provider keys, credential priority order, zero Basktre fees, and managed-only exclusions."
  },
  {
    href: "/docs/caching",
    label: "Prompt caching",
    group: "Platform",
    summary: "Anthropic cache_control on messages and tools, usage breakdown fields, and cache tariffs."
  },
  {
    href: "/docs/reasoning",
    label: "Reasoning",
    group: "Platform",
    summary: "Unified reasoning effort/thinking controls, provider mapping, and multi-turn detail replay."
  },
  {
    href: "/changelog",
    label: "Changelog",
    group: "Reference",
    summary: "API, compatibility, billing, and reliability updates shipped in Basktre."
  }
];
