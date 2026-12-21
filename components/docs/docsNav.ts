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
    href: "/guides",
    label: "Coding agent guides",
    group: "Start",
    summary: "Tested setups for Claude Code, Codex CLI, OpenCode, Aider, the Cline CLI and DeepSeek Harness."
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
    summary: "Per-IP and per-minute limits, concurrent streams, monthly token caps, and stream timeouts."
  },
  {
    href: "/docs/billing",
    label: "Billing, fee & GST",
    group: "Platform",
    summary: "Prepaid USD wallet, INR top-ups over UPI (4% fee, 18% GST, 2% FX spread), wallet holds and settlement."
  },
  {
    href: "/docs/interrupted-streams",
    label: "Interrupted streams",
    group: "Platform",
    summary: "Billing rules for disconnects, time limits, provider failures, and restarts."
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
