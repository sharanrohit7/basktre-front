/**
 * Ground-truth product facts shared by public pages, llms.txt and JSON-LD.
 * Mirrors .claude/basktre-facts.md: change both together.
 */

export const OPENAI_BASE_URL = "https://api.basktre.in/v1";
export const ANTHROPIC_BASE_URL = "https://api.basktre.in";

/** The only providers that are live. */
export const LIVE_PROVIDERS = ["OpenAI", "Anthropic", "DeepSeek"] as const;

/** Enforced on every workspace (managed and BYOK) by the router. */
export const BYOK_LIMITS = { requestsPerMinute: 300, concurrentStreams: 50 } as const;

export const TOPUP = {
  platformFeePct: 4,
  fxSpreadPct: 2,
  gstPct: 18,
  minInr: 100,
  maxInr: 100000
} as const;

/** Worked INR top-up example from /docs/billing, at ₹85.00 per USD. */
export const TOPUP_EXAMPLE = {
  rate: "₹85.00",
  credit: "₹1,000.00",
  fee: "₹40.00",
  taxable: "₹1,040.00",
  gst: "₹187.20",
  total: "₹1,227.20",
  effectiveRate: "₹86.70",
  usdCredited: "$11.53"
} as const;

export const SIGNUP_CREDIT = "$1";

/** Agents with a tested setup guide. Each guide's `tested` field in lib/guides.ts holds the month it was last run. */
export const TESTED_AGENTS = ["Claude Code", "Codex CLI", "OpenCode", "Aider", "Cline CLI", "DeepSeek Harness"] as const;

/** Editor extensions with setup notes that have not been tested. */
export const UNTESTED_SETUPS = ["Cline editor extension", "Roo Code editor extension"] as const;

/** One-line summary of top-up charges, used wherever the fee is mentioned. */
export const TOPUP_FEE_SUMMARY =
  "INR top-ups (UPI live) add a 4% platform fee and 18% GST on credit plus fee, and convert to USD with a 2% FX spread.";
