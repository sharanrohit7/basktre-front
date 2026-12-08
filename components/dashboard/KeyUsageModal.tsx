"use client";

import { useEffect, useState } from "react";
import Modal from "@/components/ui/Modal";
import { getKeyUsage, formatMutationError } from "@/lib/api";
import { approxInr, formatRateAsOf, formatUsd } from "@/lib/money";
import { useFxRate } from "@/lib/useFxRate";
import type { KeyUsageResponse, UsageKeyType } from "@/types";

const PERIODS = [7, 30, 90] as const;

interface KeyUsageModalProps {
  open: boolean;
  onClose: () => void;
  token: string;
  workspaceId: number;
  keyType: UsageKeyType;
  keyId: number;
  /** Shown in the title, e.g. the key name and prefix. */
  keyLabel: string;
}

/** Request count, tokens, cost and a daily breakdown for one key. */
export default function KeyUsageModal({ open, onClose, token, workspaceId, keyType, keyId, keyLabel }: KeyUsageModalProps) {
  const [days, setDays] = useState<number>(30);
  const [data, setData] = useState<KeyUsageResponse["data"] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Only api_key usage is billed in USD; the rupee figure is an approximation beside it.
  const { fxRate } = useFxRate(open && keyType === "api_key" ? token : null, workspaceId);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    getKeyUsage(token, workspaceId, keyType, keyId, days)
      .then((res) => {
        if (!cancelled) setData(res.data);
      })
      .catch((err) => {
        if (!cancelled) setError(formatMutationError(err, "Failed to load usage for this key."));
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, token, workspaceId, keyType, keyId, days]);

  const totals = data?.totals;
  const daily = data?.daily ?? [];
  const maxDailyTokens = Math.max(1, ...daily.map((d) => d.prompt_tokens + d.completion_tokens));

  return (
    <Modal open={open} onClose={onClose} title={`Usage · ${keyLabel}`} maxWidth={560}>
      <div style={{ display: "flex", gap: 6, marginBottom: 16 }}>
        {PERIODS.map((period) => (
          <button
            key={period}
            type="button"
            onClick={() => setDays(period)}
            className={period === days ? "btn-primary" : "btn-secondary"}
            style={{ fontSize: 12, padding: "5px 10px" }}
          >
            Last {period} days
          </button>
        ))}
      </div>

      {error && (
        <div style={{ background: "var(--danger-light)", color: "var(--danger)", padding: "10px 14px", borderRadius: "var(--radius-sm)", fontSize: 13, marginBottom: 16 }}>
          {error}
        </div>
      )}

      {loading && !data ? (
        <div style={{ padding: 24, textAlign: "center" }}>
          <span className="spinner" />
        </div>
      ) : totals ? (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 10, marginBottom: 16, opacity: loading ? 0.6 : 1 }}>
            <Stat label="Requests" value={totals.requests.toLocaleString()} detail={`${totals.success_requests.toLocaleString()} ok · ${totals.error_requests.toLocaleString()} failed`} />
            <Stat label="Tokens" value={totals.total_tokens.toLocaleString()} detail={`${totals.prompt_tokens.toLocaleString()} in · ${totals.completion_tokens.toLocaleString()} out`} />
            {keyType === "api_key" && (
              <Stat
                label="Cost"
                value={formatUsd(totals.total_cost, { decimals: 4 })}
                detail="Billed to the wallet"
                note={approxInr(totals.total_cost, fxRate)}
                noteTitle={fxRate ? formatRateAsOf(fxRate) : undefined}
              />
            )}
            <Stat label="Avg latency" value={`${Math.round(totals.avg_latency_ms)} ms`} detail={totals.last_used_at ? `Last used ${new Date(totals.last_used_at).toLocaleString()}` : "Not used in this period"} />
          </div>

          {daily.length > 0 ? (
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-2)", marginBottom: 8 }}>Tokens per day</div>
              <div style={{ display: "grid", gap: 4, maxHeight: 180, overflowY: "auto" }}>
                {daily.map((day) => {
                  const tokens = day.prompt_tokens + day.completion_tokens;
                  return (
                    <div key={day.date} style={{ display: "grid", gridTemplateColumns: "84px 1fr 80px", alignItems: "center", gap: 8, fontSize: 12 }}>
                      <span style={{ color: "var(--text-3)" }}>{day.date.slice(0, 10)}</span>
                      <div style={{ height: 8, borderRadius: 4, background: "var(--surface-hover)" }}>
                        <div style={{ width: `${(tokens / maxDailyTokens) * 100}%`, height: "100%", borderRadius: 4, background: "var(--accent)" }} />
                      </div>
                      <span style={{ textAlign: "right", fontFamily: "var(--font-mono)" }}>{tokens.toLocaleString()}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <p style={{ fontSize: 13, color: "var(--text-3)" }}>No requests from this key in the selected period.</p>
          )}

          <p style={{ fontSize: 11, color: "var(--text-3)", marginTop: 16 }}>
            Requests made before per-key statistics were released are not attributed to a key.
          </p>
        </>
      ) : null}
    </Modal>
  );
}

function Stat({ label, value, detail, note, noteTitle }: { label: string; value: string; detail: string; note?: string | null; noteTitle?: string }) {
  return (
    <div style={{ border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", padding: "10px 12px" }}>
      <div style={{ fontSize: 11, color: "var(--text-3)" }}>{label}</div>
      <div style={{ fontSize: 18, fontWeight: 600, margin: "2px 0" }}>{value}</div>
      {note && (
        <div title={noteTitle} style={{ fontSize: 11, color: "var(--text-3)", fontVariantNumeric: "tabular-nums", marginBottom: 2 }}>
          {note}
        </div>
      )}
      <div style={{ fontSize: 11, color: "var(--text-3)" }}>{detail}</div>
    </div>
  );
}
