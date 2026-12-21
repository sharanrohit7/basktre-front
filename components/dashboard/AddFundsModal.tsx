"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Modal from "@/components/ui/Modal";
import Spinner from "@/components/ui/Spinner";
import { useAuth } from "@/lib/auth";
import { ApiError, createTopup, formatMutationError, isForbiddenError, quoteTopup } from "@/lib/api";
import { openCashfreeCheckout } from "@/lib/cashfree";
import { GST_STATES, GST_STATES_BY_NAME } from "@/lib/gstStates";
import { formatInr, formatUsd } from "@/lib/money";
import type { CreateTopupRequest, TopupQuote } from "@/types";

/** sessionStorage key: the workspace a Cashfree checkout was started for, read on return. */
export const PENDING_TOPUP_WORKSPACE_KEY = "basktre_topup_workspace";

const QUICK_PICKS_INR = [500, 1000, 5000];
const DEFAULT_AMOUNT_INR = 1000;
/** Used until the first quote returns the backend's limits. */
const FALLBACK_LIMITS = { min: 100, max: 100000 };
const QUOTE_DEBOUNCE_MS = 400;

const GSTIN_PATTERN = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

const FIELD_LABELS: Record<string, string> = {
  amount_inr: "Amount",
  billing_name: "Billing name",
  billing_state_code: "State",
  gstin: "GSTIN",
  phone: "Phone"
};

const inrWhole = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

/** Readable message for a billing API error (403, 503, 502, 400 and the rest). */
export function topupErrorMessage(err: unknown, fallback: string): string {
  if (isForbiddenError(err)) return "Only workspace owners and admins can add funds.";
  if (err instanceof ApiError) {
    if (err.status === 503) {
      return /exchange rate/i.test(err.message)
        ? "Top-ups are paused while the exchange rate is updated. Please try again later."
        : "Payments are temporarily unavailable. Please try again later.";
    }
    if (err.status === 502 || err.status === 504) {
      return "The payment gateway is not responding. Please try again in a few minutes.";
    }
    if (err.status === 400 && err.message) {
      let msg = err.message;
      for (const [field, label] of Object.entries(FIELD_LABELS)) {
        msg = msg.replace(new RegExp(`\\b${field}\\b`, "g"), label);
      }
      return msg.charAt(0).toUpperCase() + msg.slice(1);
    }
  }
  return formatMutationError(err, fallback);
}

/** Whole rupees typed by the user ("1,000" ok), or null when it is not a whole number. */
function parseAmount(text: string): number | null {
  const cleaned = text.replace(/[,\s]/g, "");
  if (!/^\d{1,9}$/.test(cleaned)) return null;
  return Number(cleaned);
}

/** 10-digit Indian mobile number, accepting +91 / 91 / 0 prefixes and spaces or dashes. */
function normalizePhone(raw: string): string | null {
  if (/[^\d\s\-+()]/.test(raw)) return null;
  let digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

function formatRateTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
}

/** Basis points as a percentage label: 1800 → "18%", 250 → "2.5%". */
function bpsLabel(bps: number): string {
  return `${Number((bps / 100).toFixed(2))}%`;
}

const labelStyle: React.CSSProperties = {
  display: "block",
  fontSize: 13,
  fontWeight: 500,
  marginBottom: 6,
  color: "var(--text-2)"
};

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "10px 14px",
  borderRadius: "var(--radius-md)",
  border: "1px solid var(--border)",
  background: "var(--bg)",
  fontSize: 14,
  outline: "none",
  transition: "border-color 0.15s"
};

const hintStyle: React.CSSProperties = { fontSize: 12, color: "var(--text-3)", marginTop: 6 };
const fieldErrorStyle: React.CSSProperties = { fontSize: 12, color: "var(--danger)", marginTop: 6 };

const focusAccent = {
  onFocus: (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) =>
    (e.currentTarget.style.borderColor = "var(--accent)"),
  onBlur: (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) =>
    (e.currentTarget.style.borderColor = "var(--border)")
};

function ErrorBanner({ children }: { children: React.ReactNode }) {
  return (
    <div
      role="alert"
      style={{
        background: "var(--danger-light)",
        color: "var(--danger)",
        padding: "10px 14px",
        borderRadius: "var(--radius-sm)",
        fontSize: 13,
        marginBottom: 18,
        border: "1px solid var(--danger-border)"
      }}
    >
      {children}
    </div>
  );
}

function QuoteBreakdown({ quote, compact = false }: { quote: TopupQuote; compact?: boolean }) {
  const row: React.CSSProperties = {
    display: "flex",
    justifyContent: "space-between",
    gap: 12,
    fontSize: 13,
    color: "var(--text-2)",
    fontVariantNumeric: "tabular-nums"
  };
  return (
    <div
      style={{
        background: "var(--surface-sunken)",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-md)",
        padding: compact ? "10px 14px" : "14px 16px"
      }}
    >
      {!compact && (
        <>
          <div style={row}>
            <span>Credit</span>
            <span style={{ fontFamily: "var(--font-mono)" }}>{formatInr(quote.credit_amount)}</span>
          </div>
          <div style={{ ...row, marginTop: 6 }}>
            <span>Platform fee ({bpsLabel(quote.platform_fee_bps ?? 400)})</span>
            <span style={{ fontFamily: "var(--font-mono)" }}>+ {formatInr(quote.platform_fee)}</span>
          </div>
          <div style={{ ...row, marginTop: 6 }}>
            <span>GST ({bpsLabel(quote.gst_rate_bps)})</span>
            <span style={{ fontFamily: "var(--font-mono)" }}>+ {formatInr(quote.gst_amount)}</span>
          </div>
          <div style={{ borderTop: "1px dashed var(--border-dark)", margin: "10px 0" }} />
        </>
      )}
      <div style={{ ...row, color: "var(--text)", fontWeight: 600, fontSize: 14 }}>
        <span>You pay</span>
        <span style={{ fontFamily: "var(--font-mono)" }}>{formatInr(quote.total_amount)}</span>
      </div>
      <div style={{ fontSize: 12, lineHeight: 1.5, color: "var(--text-3)", marginTop: 8 }}>
        You get{" "}
        <strong style={{ color: "var(--success)", fontWeight: 600 }}>{formatUsd(quote.credit_usd, { decimals: 4 })}</strong>{" "}
        in credit at {formatInr(quote.effective_rate)}/USD (rate as of {formatRateTime(quote.rate_as_of)}, incl.{" "}
        {bpsLabel(quote.fx_spread_bps)} FX margin)
      </div>
    </div>
  );
}

type Step = "amount" | "billing";

function AddFundsForm({
  workspaceId,
  onClose,
  onBusyChange
}: {
  workspaceId: number;
  onClose: () => void;
  onBusyChange: (busy: boolean) => void;
}) {
  const { token } = useAuth();
  const [step, setStep] = useState<Step>("amount");

  // Step 1
  const [amountText, setAmountText] = useState(String(DEFAULT_AMOUNT_INR));
  const [limits, setLimits] = useState(FALLBACK_LIMITS);
  const [quote, setQuote] = useState<TopupQuote | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [forbidden, setForbidden] = useState(false);
  const quoteSeq = useRef(0);

  // Step 2
  const [phone, setPhone] = useState("");
  const [savedPhone, setSavedPhone] = useState<string | null>(null);
  const [billingName, setBillingName] = useState("");
  const [stateCode, setStateCode] = useState("");
  const [gstin, setGstin] = useState("");
  const [showErrors, setShowErrors] = useState(false);
  const prefilled = useRef(false);

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    onBusyChange(submitting);
  }, [submitting, onBusyChange]);

  const amount = parseAmount(amountText);
  const amountError =
    amountText.trim() === ""
      ? "Enter an amount."
      : amount === null
        ? "Enter a whole number of rupees."
        : amount < limits.min
          ? `The minimum top-up is ${inrWhole.format(limits.min)}.`
          : amount > limits.max
            ? `The maximum top-up is ${inrWhole.format(limits.max)}.`
            : null;

  // Fetch a quote, debounced, whenever the amount changes to a valid value.
  useEffect(() => {
    if (!token || forbidden) return;
    const seq = ++quoteSeq.current;
    if (amount === null || amountError) {
      setQuote(null);
      setQuoteLoading(false);
      setQuoteError(null);
      return;
    }
    setQuoteLoading(true);
    setQuoteError(null);
    const timer = setTimeout(() => {
      quoteTopup(token, workspaceId, amount)
        .then((res) => {
          if (seq !== quoteSeq.current) return;
          const q = res.data.quote;
          setQuote(q);
          if (q.min_amount_inr > 0 && q.max_amount_inr >= q.min_amount_inr) {
            setLimits({ min: q.min_amount_inr, max: q.max_amount_inr });
          }
          if (!prefilled.current) {
            prefilled.current = true;
            const d = q.billing_defaults ?? {};
            if (d.phone) {
              setSavedPhone(d.phone);
              setPhone(d.phone);
            }
            if (d.billing_name) setBillingName(d.billing_name);
            if (d.billing_state_code && GST_STATES.some((s) => s.code === d.billing_state_code)) {
              setStateCode(d.billing_state_code);
            }
            if (d.gstin) setGstin(d.gstin.toUpperCase());
          }
        })
        .catch((err) => {
          if (seq !== quoteSeq.current) return;
          setQuote(null);
          if (isForbiddenError(err)) setForbidden(true);
          setQuoteError(topupErrorMessage(err, "Could not price this top-up."));
        })
        .finally(() => {
          if (seq === quoteSeq.current) setQuoteLoading(false);
        });
    }, QUOTE_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [token, workspaceId, amount, amountError, forbidden]);

  // ─── Billing validation ───────────────────────────
  const trimmedName = billingName.replace(/\s+/g, " ").trim();
  const normalizedPhone = phone.trim() ? normalizePhone(phone) : null;
  const phoneError = phone.trim()
    ? normalizedPhone
      ? null
      : "Enter a 10-digit Indian mobile number (e.g. 98765 43210 or +91 98765 43210)."
    : savedPhone
      ? null
      : "A mobile number is required for payment.";
  const nameError =
    trimmedName.length < 3 || trimmedName.length > 100
      ? "Enter the name for the invoice (3–100 characters)."
      : /[<>]/.test(trimmedName)
        ? "The name cannot contain < or >."
        : null;
  const stateError = stateCode ? null : "Select your state.";
  const cleanGstin = gstin.replace(/\s/g, "").toUpperCase();
  const gstinError = !cleanGstin
    ? null
    : cleanGstin.length !== 15
      ? "A GSTIN has 15 characters."
      : !GSTIN_PATTERN.test(cleanGstin)
        ? "This is not a valid GSTIN."
        : stateCode && cleanGstin.slice(0, 2) !== stateCode
          ? `This GSTIN is registered in state ${cleanGstin.slice(0, 2)}, not ${stateCode}. Check the state or the GSTIN.`
          : null;
  const billingValid = !phoneError && !nameError && !stateError && !gstinError;

  const canContinue = !forbidden && !amountError && !!quote && !quoteLoading && !quoteError;

  const handleGstinChange = useCallback(
    (value: string) => {
      const next = value.replace(/\s/g, "").toUpperCase().slice(0, 15);
      setGstin(next);
      // Pick the state from the GSTIN when none is chosen yet.
      if (!stateCode && /^\d{2}/.test(next)) {
        const code = next.slice(0, 2);
        if (GST_STATES.some((s) => s.code === code)) setStateCode(code);
      }
    },
    [stateCode]
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (step === "amount") {
      if (canContinue) setStep("billing");
      return;
    }
    setShowErrors(true);
    if (!billingValid || amount === null || amountError || submitting) return;
    if (!token) {
      setSubmitError("Not authenticated. Please sign in again.");
      return;
    }

    const body: CreateTopupRequest = {
      amount_inr: amount,
      billing_name: trimmedName,
      billing_state_code: stateCode
    };
    if (normalizedPhone) body.phone = normalizedPhone;
    if (cleanGstin) body.gstin = cleanGstin;

    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await createTopup(token, workspaceId, body);
      const { payment_session_id: sessionId, mode } = res.data;
      if (!sessionId) throw new Error("The payment gateway did not return a checkout session. Please try again.");
      try {
        sessionStorage.setItem(PENDING_TOPUP_WORKSPACE_KEY, String(workspaceId));
      } catch {
        // Storage can be unavailable (private mode); the active workspace is used instead.
      }
      await openCashfreeCheckout(sessionId, mode === "production" ? "production" : "sandbox");
      // Checkout navigates this tab away; keep the form locked until it does.
    } catch (err) {
      setSubmitError(topupErrorMessage(err, "Could not start the payment. Please try again."));
      setSubmitting(false);
    }
  }

  const quickPicks = QUICK_PICKS_INR.filter((v) => v >= limits.min && v <= limits.max);

  return (
    <form onSubmit={handleSubmit} noValidate>
      {forbidden && <ErrorBanner>Only workspace owners and admins can add funds to this workspace.</ErrorBanner>}

      {step === "amount" ? (
        <>
          <div style={{ marginBottom: 14 }}>
            <label htmlFor="topup-amount" style={labelStyle}>
              Credit to buy (₹, before fee &amp; GST)
            </label>
            <div style={{ position: "relative" }}>
              <span
                aria-hidden
                style={{
                  position: "absolute",
                  left: 14,
                  top: "50%",
                  transform: "translateY(-50%)",
                  fontSize: 14,
                  color: "var(--text-3)"
                }}
              >
                ₹
              </span>
              <input
                id="topup-amount"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={amountText}
                onChange={(e) => setAmountText(e.target.value)}
                disabled={forbidden}
                autoFocus
                aria-invalid={!!amountError}
                style={{ ...inputStyle, paddingLeft: 30, fontFamily: "var(--font-mono)" }}
                {...focusAccent}
              />
            </div>
            {amountError ? (
              <div style={fieldErrorStyle}>{amountError}</div>
            ) : (
              <div style={hintStyle}>
                Whole rupees, {inrWhole.format(limits.min)} to {inrWhole.format(limits.max)}.
              </div>
            )}
          </div>

          {quickPicks.length > 0 && (
            <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
              {quickPicks.map((v) => {
                const selected = amount === v;
                return (
                  <button
                    key={v}
                    type="button"
                    disabled={forbidden}
                    onClick={() => setAmountText(String(v))}
                    aria-pressed={selected}
                    style={{
                      flex: 1,
                      padding: "8px 10px",
                      borderRadius: "var(--radius-md)",
                      border: selected ? "1.5px solid var(--accent)" : "1px solid var(--border)",
                      background: selected ? "var(--accent-light)" : "var(--bg)",
                      color: selected ? "var(--accent)" : "var(--text)",
                      fontSize: 13,
                      fontWeight: 500,
                      cursor: forbidden ? "not-allowed" : "pointer",
                      transition: "border-color 0.15s, background 0.15s"
                    }}
                  >
                    {inrWhole.format(v)}
                  </button>
                );
              })}
            </div>
          )}

          {!forbidden && quoteError && <ErrorBanner>{quoteError}</ErrorBanner>}

          {!forbidden && !amountError && !quoteError && (
            <div style={{ marginBottom: 22, minHeight: 120 }}>
              {quote ? (
                <div style={{ opacity: quoteLoading ? 0.55 : 1, transition: "opacity 0.15s" }}>
                  <QuoteBreakdown quote={quote} />
                </div>
              ) : quoteLoading ? (
                <div className="skeleton" style={{ height: 120, borderRadius: "var(--radius-md)" }} />
              ) : null}
            </div>
          )}

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary"
              style={{ fontSize: 13, padding: "8px 16px" }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!canContinue}
              className="btn-accent"
              style={{ fontSize: 13, padding: "8px 16px" }}
            >
              {quoteLoading && !forbidden && !amountError ? (
                <>
                  <Spinner size="sm" white />
                  Pricing...
                </>
              ) : (
                "Continue"
              )}
            </button>
          </div>
        </>
      ) : (
        <>
          {quote && (
            <div style={{ marginBottom: 18 }}>
              <QuoteBreakdown quote={quote} compact />
            </div>
          )}

          {submitError && <ErrorBanner>{submitError}</ErrorBanner>}

          <div style={{ marginBottom: 16 }}>
            <label htmlFor="topup-phone" style={labelStyle}>
              Mobile number
            </label>
            <input
              id="topup-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel-national"
              placeholder="98765 43210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              disabled={submitting}
              aria-invalid={showErrors && !!phoneError}
              style={inputStyle}
              {...focusAccent}
            />
            {showErrors && phoneError ? (
              <div style={fieldErrorStyle}>{phoneError}</div>
            ) : (
              <div style={hintStyle}>Indian mobile, used by the payment gateway. A new number is saved to your profile.</div>
            )}
          </div>

          <div style={{ marginBottom: 16 }}>
            <label htmlFor="topup-billing-name" style={labelStyle}>
              Billing name
            </label>
            <input
              id="topup-billing-name"
              type="text"
              autoComplete="name"
              placeholder="Person or company name for the invoice"
              maxLength={100}
              value={billingName}
              onChange={(e) => setBillingName(e.target.value)}
              disabled={submitting}
              aria-invalid={showErrors && !!nameError}
              style={inputStyle}
              {...focusAccent}
            />
            {showErrors && nameError && <div style={fieldErrorStyle}>{nameError}</div>}
          </div>

          <div style={{ marginBottom: 16 }}>
            <label htmlFor="topup-state" style={labelStyle}>
              State
            </label>
            <select
              id="topup-state"
              value={stateCode}
              onChange={(e) => setStateCode(e.target.value)}
              disabled={submitting}
              aria-invalid={showErrors && !!stateError}
              style={{ ...inputStyle, cursor: submitting ? "not-allowed" : "pointer" }}
              {...focusAccent}
            >
              <option value="">Select state or union territory</option>
              {GST_STATES_BY_NAME.map((s) => (
                <option key={s.code} value={s.code}>
                  {s.name} ({s.code})
                </option>
              ))}
            </select>
            {showErrors && stateError && <div style={fieldErrorStyle}>{stateError}</div>}
          </div>

          <div style={{ marginBottom: 22 }}>
            <label htmlFor="topup-gstin" style={labelStyle}>
              GSTIN <span style={{ fontWeight: 400, color: "var(--text-3)" }}>(optional)</span>
            </label>
            <input
              id="topup-gstin"
              type="text"
              autoComplete="off"
              placeholder="29ABCDE1234F1Z5"
              value={gstin}
              onChange={(e) => handleGstinChange(e.target.value)}
              disabled={submitting}
              aria-invalid={!!gstinError && (showErrors || cleanGstin.length === 15)}
              style={{ ...inputStyle, fontFamily: "var(--font-mono)", textTransform: "uppercase" }}
              {...focusAccent}
            />
            {gstinError && (showErrors || cleanGstin.length === 15) ? (
              <div style={fieldErrorStyle}>{gstinError}</div>
            ) : (
              <div style={hintStyle}>Add it to claim input tax credit. GST invoices are issued on request.</div>
            )}
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
            <button
              type="button"
              onClick={() => {
                setStep("amount");
                setSubmitError(null);
                setShowErrors(false);
              }}
              disabled={submitting}
              className="btn-secondary"
              style={{ fontSize: 13, padding: "8px 16px" }}
            >
              Back
            </button>
            <button
              type="submit"
              disabled={submitting || !quote}
              className="btn-accent"
              style={{ fontSize: 13, padding: "8px 16px" }}
            >
              {submitting ? (
                <>
                  <Spinner size="sm" white />
                  Opening payment...
                </>
              ) : quote ? (
                `Pay ${formatInr(quote.total_amount)}`
              ) : (
                "Pay"
              )}
            </button>
          </div>
        </>
      )}
    </form>
  );
}

export default function AddFundsModal({
  open,
  onClose,
  workspaceId
}: {
  open: boolean;
  onClose: () => void;
  workspaceId: number;
}) {
  const [busy, setBusy] = useState(false);

  const handleClose = useCallback(() => {
    if (busy) return;
    onClose();
  }, [busy, onClose]);

  return (
    <Modal open={open} onClose={handleClose} title="Add funds" maxWidth={480}>
      {/* Modal renders nothing while closed, so the form's state resets on each open. */}
      <AddFundsForm key={workspaceId} workspaceId={workspaceId} onClose={handleClose} onBusyChange={setBusy} />
    </Modal>
  );
}
