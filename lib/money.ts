// Money formatting shared by the dashboard. Isomorphic: no React, no browser APIs.
//
// The wallet ledger is in USD. Rupee figures are only an approximation shown
// beside key totals, converted with the backend's effective (spread-included) rate.

import type { FxRate } from "@/types";

/** Shown for amounts that cannot be parsed (NaN, Infinity, blank strings). */
const MISSING = "—";

/** Parses a number or a decimal string. Blank strings count as missing, not as zero. */
function toNumber(value: number | string | null | undefined): number {
  if (typeof value === "number") return value;
  if (typeof value !== "string" || value.trim() === "") return NaN;
  return Number(value);
}

export interface FormatUsdOptions {
  /**
   * Sub-cent precision for per-request costs: 6 decimals when |value| < $0.01
   * (zero included), else 4. "$0.000420", "$0.0123", "$12.5300".
   */
  precise?: boolean;
  /** Fixed number of decimals (0–10). Ignored when `precise` is set. Default 2. */
  decimals?: number;
}

/**
 * Formats a USD amount: "$12.53", "-$1.25". No thousands separators, matching
 * the dashboard's existing `toFixed` output. Non-finite input gives "—".
 */
export function formatUsd(value: number | string, opts: FormatUsdOptions = {}): string {
  const n = toNumber(value);
  if (!Number.isFinite(n)) return MISSING;
  const abs = Math.abs(n);
  const decimals = opts.precise
    ? abs < 0.01
      ? 6
      : 4
    : Math.min(10, Math.max(0, Math.trunc(opts.decimals ?? 2)));
  const digits = abs.toFixed(decimals);
  // Values that round to zero never get a sign ("$0.00", not "-$0.00").
  const negative = n < 0 && Number(digits) !== 0;
  return `${negative ? "-" : ""}$${digits}`;
}

const inrFormatters = new Map<number, Intl.NumberFormat>();

/** en-IN currency formatter with 2 to `maxDecimals` fraction digits, cached per precision. */
function inrFormatter(maxDecimals: number): Intl.NumberFormat {
  let f = inrFormatters.get(maxDecimals);
  if (!f) {
    f = new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
      maximumFractionDigits: maxDecimals
    });
    inrFormatters.set(maxDecimals, f);
  }
  return f;
}

/** Formats rupees with Indian digit grouping and 2 decimals: "₹1,18,000.00". Non-finite input gives "—". */
export function formatInr(value: number | string): string {
  const n = toNumber(value);
  if (!Number.isFinite(n)) return MISSING;
  return inrFormatter(2).format(n);
}

/** The rate used for conversions, or null when it is missing or not a positive number. */
function effectiveRate(fx: FxRate | null | undefined): number | null {
  if (!fx) return null;
  const rate = toNumber(fx.effective_rate);
  return Number.isFinite(rate) && rate > 0 ? rate : null;
}

/**
 * Approximate rupee value of a USD amount: "≈ ₹1,000.12".
 * Returns null when there is no usable rate or the amount is not finite.
 *
 * Precision rule:
 * - |₹| ≥ 1 (or exactly 0): 2 decimals, "≈ ₹1,086.25".
 * - |₹| < 1: enough decimals for 4 significant digits, at least 2 and at most 8,
 *   with trailing zeros trimmed back to 2: ₹0.5 → "≈ ₹0.50", ₹0.0123456 → "≈ ₹0.01235",
 *   ₹0.0000123456 → "≈ ₹0.00001235". Anything below ₹0.000000005 shows as "≈ ₹0.00".
 */
export function approxInr(usd: number | string, fx: FxRate | null | undefined): string | null {
  const rate = effectiveRate(fx);
  const n = toNumber(usd);
  if (rate === null || !Number.isFinite(n)) return null;
  const inr = n * rate;
  const abs = Math.abs(inr);
  let maxDecimals = 2;
  if (abs > 0 && abs < 1) {
    // Leading zeros after the decimal point, plus 4 significant digits.
    maxDecimals = Math.min(8, Math.max(2, Math.floor(-Math.log10(abs)) + 4));
  }
  return `≈ ${inrFormatter(maxDecimals).format(inr)}`;
}

/**
 * Short label for the rate behind approxInr: "rate ₹86.70/USD as of 8 Dec".
 * Uses the effective rate (the one conversions use). The date part is dropped
 * when `as_of` cannot be parsed.
 */
export function formatRateAsOf(fx: FxRate): string {
  const rate = effectiveRate(fx);
  const rateLabel = `rate ${rate === null ? MISSING : formatInr(rate)}/USD`;
  const asOf = new Date(fx.as_of);
  if (Number.isNaN(asOf.getTime())) return rateLabel;
  return `${rateLabel} as of ${asOf.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`;
}
