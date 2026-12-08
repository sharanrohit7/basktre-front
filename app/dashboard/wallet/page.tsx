"use client";

import { Suspense, useEffect, useState, useCallback, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { ApiError, getTopup, getWallet, getWalletTransactions } from "@/lib/api";
import { approxInr, formatInr, formatRateAsOf, formatUsd } from "@/lib/money";
import { useFxRate } from "@/lib/useFxRate";
import { useToast } from "@/components/ui/Toast";
import Spinner from "@/components/ui/Spinner";
import type { WorkspaceWallet, WalletTransaction, Topup } from "@/types";
import EmptyState from "@/components/dashboard/EmptyState";
import CreateWorkspaceModal from "@/components/dashboard/CreateWorkspaceModal";
import AddFundsModal, { PENDING_TOPUP_WORKSPACE_KEY, topupErrorMessage } from "@/components/dashboard/AddFundsModal";

const TOPUP_POLL_INTERVAL_MS = 2000;
const TOPUP_POLL_TIMEOUT_MS = 60000;

const REFERENCE_TYPE_LABELS: Record<string, string> = {
  llm_request: "LLM request",
  manual_credit: "Manual credit",
  gateway_credit: "Wallet top-up",
  refund: "Refund",
  adjustment: "Balance adjustment",
};

function isCreditTransaction(tx: WalletTransaction): boolean {
  const type = tx.transaction_type?.toLowerCase();
  if (type === "credit") return true;
  if (type === "debit") return false;
  if (tx.balance_after != null && tx.balance_before != null) {
    return tx.balance_after >= tx.balance_before;
  }
  return tx.amount >= 0;
}

function formatTransactionAmount(amount: number): string {
  const abs = Math.abs(Number(amount) || 0);
  const decimals = abs > 0 && abs < 0.01 ? 6 : 4;
  return formatUsd(abs, { decimals });
}

function formatTransactionDescription(tx: WalletTransaction): string {
  if (tx.description) return tx.description;
  const refLabel = tx.reference_type
    ? (REFERENCE_TYPE_LABELS[tx.reference_type] ?? tx.reference_type.replace(/_/g, " "))
    : "";
  if (refLabel && tx.reference_id) return `${refLabel} (${tx.reference_id})`;
  return refLabel || tx.reference_id || "—";
}

function readPendingTopupWorkspace(): number | null {
  try {
    const raw = sessionStorage.getItem(PENDING_TOPUP_WORKSPACE_KEY);
    const id = raw ? Number(raw) : NaN;
    return Number.isInteger(id) && id > 0 ? id : null;
  } catch {
    return null;
  }
}

function clearPendingTopupWorkspace() {
  try {
    sessionStorage.removeItem(PENDING_TOPUP_WORKSPACE_KEY);
  } catch {
    // ignore
  }
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Handles the return from Cashfree checkout (`/dashboard/wallet?order_id=...`):
 * polls the top-up while it is pending, shows the outcome as a toast, asks the
 * page to refresh, and removes order_id from the URL. Must sit inside a
 * <Suspense> boundary because it reads useSearchParams().
 */
function TopupReturnHandler({ onSettled }: { onSettled: () => void }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { token, activeWorkspace } = useAuth();
  const { addToast } = useToast();
  const orderId = searchParams.get("order_id");
  const [checking, setChecking] = useState(false);

  // Refs survive React strict mode's simulated unmount/remount, so one order
  // is polled once, and the loop stops only on a real unmount.
  const handledOrderRef = useRef<string | null>(null);
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const onSettledRef = useRef(onSettled);
  onSettledRef.current = onSettled;

  const activeWorkspaceId = activeWorkspace?.id ?? null;

  useEffect(() => {
    if (!orderId || !token) return;
    const workspaceId = readPendingTopupWorkspace() ?? activeWorkspaceId;
    if (!workspaceId) return; // wait for the active workspace to hydrate
    if (handledOrderRef.current === orderId) return;
    handledOrderRef.current = orderId;

    const removeOrderIdFromUrl = () => {
      const params = new URLSearchParams(window.location.search);
      params.delete("order_id");
      const query = params.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    };

    (async () => {
      setChecking(true);
      const deadline = Date.now() + TOPUP_POLL_TIMEOUT_MS;
      let topup: Topup | null = null;
      let fatalError: unknown = null;

      for (;;) {
        try {
          topup = (await getTopup(token, workspaceId, orderId)).data.topup;
        } catch (err) {
          // 4xx other than 429 will not change by retrying; 5xx and network errors may.
          if (err instanceof ApiError && err.status >= 400 && err.status < 500 && err.status !== 429) {
            fatalError = err;
            break;
          }
        }
        if (!mountedRef.current) return;
        if (topup && topup.status !== "pending") break;
        if (Date.now() + TOPUP_POLL_INTERVAL_MS > deadline) break;
        await sleep(TOPUP_POLL_INTERVAL_MS);
        if (!mountedRef.current) return;
      }

      setChecking(false);
      clearPendingTopupWorkspace();

      if (fatalError) {
        addToast("error", topupErrorMessage(fatalError, "Could not check the payment status."));
      } else if (topup?.status === "credited") {
        addToast(
          "success",
          `${formatInr(topup.total_amount)} paid — ${formatUsd(topup.credit_usd, { decimals: 4 })} added to your wallet`
        );
      } else if (topup?.status === "expired" || topup?.status === "failed") {
        addToast("error", "Payment not completed");
      } else if (topup?.status === "review") {
        addToast(
          "info",
          "Payment received, being verified — contact support if not credited within a day"
        );
      } else {
        addToast("info", "Payment is processing; your balance will update shortly");
      }

      onSettledRef.current();
      removeOrderIdFromUrl();
    })();
  }, [orderId, token, activeWorkspaceId, addToast, router, pathname]);

  if (!orderId || !checking) return null;

  return (
    <div
      role="status"
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        background: "var(--accent-light)",
        color: "var(--text-2)",
        padding: "12px 16px",
        borderRadius: "var(--radius-sm)",
        fontSize: 13,
        marginBottom: 24,
        border: "1px solid var(--accent-border)"
      }}
    >
      <Spinner size="sm" />
      Confirming your payment with the payment gateway…
    </div>
  );
}

export default function WalletPage() {
  const { activeWorkspace, token } = useAuth();
  const [wallet, setWallet] = useState<WorkspaceWallet | null>(null);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreateWs, setShowCreateWs] = useState(false);
  const [showAddFunds, setShowAddFunds] = useState(false);
  const { fxRate } = useFxRate(token, activeWorkspace?.id);

  const activeWsIdRef = useRef<number | undefined>(activeWorkspace?.id);
  activeWsIdRef.current = activeWorkspace?.id;

  const load = useCallback(async (opts: { silent?: boolean } = {}) => {
    if (!activeWorkspace || !token) return;
    const wsId = activeWorkspace.id;

    if (!opts.silent) setLoading(true);
    setError(null);
    try {
      const [walletRes, txRes] = await Promise.all([
        getWallet(token, wsId),
        getWalletTransactions(token, wsId),
      ]);
      if (activeWsIdRef.current !== wsId) return;
      setWallet(walletRes.data?.wallet || null);
      setTransactions(txRes.data?.transactions || []);
    } catch (e: any) {
      if (activeWsIdRef.current !== wsId) return;
      setError(e.message || "Failed to load wallet data");
    } finally {
      if (activeWsIdRef.current !== wsId) return;
      setLoading(false);
    }
  }, [activeWorkspace, token]);

  useEffect(() => {
    setWallet(null);
    setTransactions([]);
    setError(null);
  }, [activeWorkspace?.id]);

  useEffect(() => {
    load();
  }, [load]);

  const refreshAfterTopup = useCallback(() => {
    load({ silent: true });
  }, [load]);

  const topupReturn = (
    <Suspense fallback={null}>
      <TopupReturnHandler onSettled={refreshAfterTopup} />
    </Suspense>
  );

  if (!activeWorkspace) {
    return (
      <>
        {topupReturn}
        <EmptyState
          headline="No workspace selected"
          subtext="Please select or create a workspace to view its wallet."
          action={
            <button
              onClick={() => setShowCreateWs(true)}
              className="btn-accent"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              Create a workspace
            </button>
          }
        />
        <CreateWorkspaceModal open={showCreateWs} onClose={() => setShowCreateWs(false)} />
      </>
    );
  }

  // The frontend has no workspace role (Workspace carries none), so the button
  // shows for every member of a managed workspace; the modal explains a 403.
  const canAddFunds = activeWorkspace.inference_mode !== "byok";
  const balanceInr = wallet ? approxInr(wallet.balance, fxRate) : null;

  return (
    <div style={{ maxWidth: 900, width: "100%" }}>
      <div style={{ marginBottom: 32 }}>
        <h1 className="font-display" style={{ fontSize: 28, lineHeight: 1.1, marginBottom: 6 }}>Wallet</h1>
        <p style={{ fontSize: 13, color: "var(--text-3)" }}>
          Manage your balance and view transaction history for {activeWorkspace.name}
        </p>
      </div>

      {topupReturn}

      {error && (
        <div
          style={{
            background: "var(--danger-light)",
            color: "var(--danger)",
            padding: "12px 16px",
            borderRadius: "var(--radius-sm)",
            fontSize: 13,
            marginBottom: 24,
            border: "1px solid var(--danger-border)",
          }}
        >
          {error}
        </div>
      )}

      {/* Wallet Balance Card */}
      <div
        style={{
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-lg)",
          padding: 24,
          marginBottom: 32,
          boxShadow: "var(--shadow-sm)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <div style={{ fontSize: 13, color: "var(--text-2)", marginBottom: 8 }}>Available Balance</div>
            <div style={{ fontSize: 40, fontWeight: 600, letterSpacing: "-0.03em", color: "var(--text)", fontVariantNumeric: "tabular-nums" }}>
              {loading ? (
                <div className="skeleton" style={{ width: 120, height: 40 }} />
              ) : wallet ? (
                formatUsd(wallet.balance, { decimals: 4 })
              ) : (
                "$0.0000"
              )}
            </div>
            {!loading && wallet && balanceInr && fxRate && (
              <div style={{ fontSize: 12, color: "var(--text-3)", marginTop: 6, fontVariantNumeric: "tabular-nums" }}>
                {balanceInr} · {formatRateAsOf(fxRate)}
              </div>
            )}
            {!loading && wallet && Number(wallet.credit_limit || 0) > 0 && (
              <div style={{ fontSize: 12, color: "var(--text-3)", marginTop: 8 }}>
                Includes {formatUsd(wallet.credit_limit || 0)} promotional credit
              </div>
            )}
          </div>
          {canAddFunds && (
            <div>
              <button className="btn-accent" disabled={loading} onClick={() => setShowAddFunds(true)}>
                Add funds
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Transactions Table */}
      <div
        style={{
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-lg)",
          padding: 24,
          boxShadow: "var(--shadow-sm)",
        }}
      >
        <h2 style={{ fontSize: 17, fontWeight: 600, marginBottom: 16 }}>
          Recent Transactions
        </h2>

        {loading ? (
          <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
             {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="skeleton" style={{ height: 48, marginBottom: 1 }} />
             ))}
          </div>
        ) : transactions.length === 0 ? (
          <div style={{ textAlign: "center", padding: "3rem", color: "var(--text-3)", fontSize: 14 }}>
            No transactions found for this workspace.
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, textAlign: "left" }}>
              <thead>
                <tr>
                  <th style={{ fontWeight: 500, color: "var(--text-3)", fontSize: 12, padding: "0 12px 12px 0", borderBottom: "1px solid var(--border-dark)" }}>Date</th>
                  <th style={{ fontWeight: 500, color: "var(--text-3)", fontSize: 12, padding: "0 12px 12px 0", borderBottom: "1px solid var(--border-dark)" }}>Description</th>
                  <th style={{ fontWeight: 500, color: "var(--text-3)", fontSize: 12, padding: "0 12px 12px 0", borderBottom: "1px solid var(--border-dark)" }}>Type</th>
                  <th style={{ fontWeight: 500, color: "var(--text-3)", fontSize: 12, padding: "0 12px 12px 0", borderBottom: "1px solid var(--border-dark)", textAlign: "right" }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => {
                  const isCredit = isCreditTransaction(tx);
                  return (
                    <tr key={tx.id} style={{ borderBottom: "1px solid var(--border)" }}>
                      <td style={{ padding: "14px 12px 14px 0", color: "var(--text-3)", whiteSpace: "nowrap" }}>
                        {new Date(tx.created_at).toLocaleString([], {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                      <td style={{ padding: "14px 12px 14px 0", color: "var(--text-2)" }}>
                        {formatTransactionDescription(tx)}
                      </td>
                      <td style={{ padding: "14px 12px 14px 0", color: "var(--text-2)" }}>
                        <span
                          style={{
                            display: "inline-block",
                            fontSize: 11,
                            fontWeight: 500,
                            padding: "2px 8px",
                            borderRadius: "var(--radius-sm)",
                            background: isCredit ? "var(--success-light)" : "var(--tag-bg)",
                            color: isCredit ? "var(--success)" : "var(--text-2)",
                            border: `1px solid ${isCredit ? "var(--success-border)" : "var(--border)"}`,
                          }}
                        >
                          {isCredit ? "Added" : "Deducted"}
                        </span>
                      </td>
                      <td
                        style={{
                          padding: "14px 12px 14px 0",
                          fontFamily: "var(--font-mono)",
                          textAlign: "right",
                          color: isCredit ? "var(--success)" : "var(--text)",
                          fontWeight: 500,
                        }}
                      >
                        {formatTransactionAmount(tx.amount)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <CreateWorkspaceModal open={showCreateWs} onClose={() => setShowCreateWs(false)} />
      {canAddFunds && (
        <AddFundsModal
          open={showAddFunds}
          onClose={() => setShowAddFunds(false)}
          workspaceId={activeWorkspace.id}
        />
      )}
    </div>
  );
}
