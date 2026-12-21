"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Modal from "@/components/ui/Modal";
import Spinner from "@/components/ui/Spinner";
import GoogleSignInButton from "@/components/ui/GoogleSignInButton";
import GitHubSignInButton from "@/components/auth/GitHubSignInButton";
import OtpInput, { OTP_LENGTH, type OtpInputHandle } from "@/components/auth/OtpInput";
import { ApiError, sendEmailOTP, verifyEmailOTP } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/components/ui/Toast";

type AuthStep = "email" | "otp" | "name";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_EMAIL_LENGTH = 255;
const MAX_NAME_LENGTH = 100;
const DEFAULT_EXPIRY_SECONDS = 120;
const DEFAULT_RESEND_SECONDS = 60;

const MODAL_TITLES: Record<AuthStep, string> = {
  email: "Sign in or create account",
  otp: "Check your email",
  name: "One last step"
};

function formatCountdown(seconds: number): string {
  const clamped = Math.max(0, seconds);
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function secondsRemaining(targetMs: number | null, nowMs: number): number {
  if (!targetMs) return 0;
  return Math.max(0, Math.ceil((targetMs - nowMs) / 1000));
}

function hasControlChar(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code < 0x20 || code === 0x7f) return true;
  }
  return false;
}

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  /** Only changes the first screen's title; the email, Google and GitHub flow is the same. */
  mode?: "signin" | "signup";
}

export default function AuthModal({ open, onClose, mode = "signup" }: AuthModalProps) {
  const { loginWithSession } = useAuth();
  const { addToast } = useToast();
  const router = useRouter();
  const otpInputRef = useRef<OtpInputHandle>(null);

  const [step, setStep] = useState<AuthStep>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [lockedOut, setLockedOut] = useState(false);
  const [expiresAtMs, setExpiresAtMs] = useState<number | null>(null);
  const [resendAtMs, setResendAtMs] = useState<number | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const resetState = useCallback(() => {
    setStep("email");
    setEmail("");
    setOtp("");
    setName("");
    setError(null);
    setLoading(false);
    setResending(false);
    setLockedOut(false);
    setExpiresAtMs(null);
    setResendAtMs(null);
  }, []);

  const handleClose = useCallback(() => {
    resetState();
    onClose();
  }, [onClose, resetState]);

  // Tick once per second while either countdown is active.
  useEffect(() => {
    if (!open || step === "email") return;
    if (!expiresAtMs && !resendAtMs) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [open, step, expiresAtMs, resendAtMs]);

  const expirySeconds = secondsRemaining(expiresAtMs, nowMs);
  const resendSeconds = secondsRemaining(resendAtMs, nowMs);
  const isExpired = step === "otp" && expiresAtMs !== null && expirySeconds === 0;

  async function requestOTP(rawEmail: string, isResend: boolean) {
    const normalized = rawEmail.trim().toLowerCase();
    if (!normalized) {
      setError("Enter your email address.");
      return;
    }
    if (normalized.length > MAX_EMAIL_LENGTH || hasControlChar(normalized) || !EMAIL_PATTERN.test(normalized)) {
      setError("Enter a valid email address.");
      return;
    }

    setError(null);
    if (isResend) {
      setResending(true);
    } else {
      setLoading(true);
    }

    try {
      const res = await sendEmailOTP(normalized);
      const now = Date.now();
      const ttlSec = res.data?.expires_in_seconds ?? DEFAULT_EXPIRY_SECONDS;
      const cooldownSec = res.data?.resend_after_seconds ?? DEFAULT_RESEND_SECONDS;
      setEmail(normalized);
      setOtp("");
      setLockedOut(false);
      setNowMs(now);
      setExpiresAtMs(now + ttlSec * 1000);
      setResendAtMs(now + cooldownSec * 1000);
      setStep("otp");
      if (isResend) {
        addToast("info", "A new verification code has been sent.");
        otpInputRef.current?.focusFirst();
      }
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 429 && err.retryAfterSeconds) {
          const now = Date.now();
          setNowMs(now);
          setResendAtMs(now + err.retryAfterSeconds * 1000);
        }
        setError(err.message);
      } else {
        setError(err instanceof Error ? err.message : "Could not send verification code. Please try again.");
      }
    } finally {
      setLoading(false);
      setResending(false);
    }
  }

  async function submitVerification(codeToVerify: string, submittedName?: string) {
    if (loading || lockedOut) return;
    const cleanCode = codeToVerify.replace(/\D/g, "");
    if (cleanCode.length !== OTP_LENGTH) {
      setError(`Enter the ${OTP_LENGTH}-digit verification code.`);
      return;
    }
    if (step === "name") {
      const trimmedName = (submittedName ?? "").trim();
      if (!trimmedName) {
        setError("Enter your name to create your account.");
        return;
      }
      if (trimmedName.length > MAX_NAME_LENGTH || hasControlChar(trimmedName)) {
        setError(`Name must be at most ${MAX_NAME_LENGTH} characters with no control characters.`);
        return;
      }
    }

    setError(null);
    setLoading(true);
    try {
      const res = await verifyEmailOTP(email, cleanCode, submittedName);
      const { user, token, is_new_user } = res.data;
      await loginWithSession(token, user);
      addToast(
        "success",
        is_new_user
          ? `Account created. Welcome, ${user.name || user.email}!`
          : `Welcome back, ${user.name || user.email}!`
      );
      handleClose();
      router.push("/dashboard");
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.code === "MISSING_REQUIRED_FIELD") {
          setError(null);
          setStep("name");
          return;
        }
        if (err.status === 429) {
          // Only clear and lock out the form when the backend deleted the OTP
          // after max wrong attempts. A shared/IP 429 leaves the code valid.
          const isAttemptLockout = /too many verification attempts/i.test(err.message);
          if (isAttemptLockout) {
            setLockedOut(true);
            setOtp("");
            setStep("otp");
          } else if (err.retryAfterSeconds) {
            const now = Date.now();
            setNowMs(now);
            setResendAtMs(now + err.retryAfterSeconds * 1000);
          }
          setError(err.message);
          return;
        }
        if (err.status === 401) {
          setOtp("");
          if (step === "name") {
            setStep("otp");
            setExpiresAtMs(Date.now());
            setError("Your verification code expired before completing signup. Request a new code.");
          } else {
            setError(err.message);
            window.setTimeout(() => otpInputRef.current?.focusFirst(), 0);
          }
          return;
        }
        setError(err.message);
      } else {
        setError(err instanceof Error ? err.message : "Verification failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    void requestOTP(email, false);
  }

  function handleOtpSubmit(e: React.FormEvent) {
    e.preventDefault();
    void submitVerification(otp);
  }

  function handleNameSubmit(e: React.FormEvent) {
    e.preventDefault();
    void submitVerification(otp, name);
  }

  function handleChangeEmail() {
    setStep("email");
    setOtp("");
    setName("");
    setError(null);
    setLockedOut(false);
    setExpiresAtMs(null);
    setResendAtMs(null);
  }

  return (
    <Modal open={open} onClose={handleClose} title={step === "email" && mode === "signin" ? "Sign in to Basktre" : MODAL_TITLES[step]} maxWidth={420}>
      {step === "email" && (
        <form onSubmit={handleEmailSubmit} noValidate>
          <p className="text-[14px] leading-relaxed text-[var(--text-2)]">
            Enter your email to receive a 6-digit verification code. No password needed.
          </p>

          <div className="mt-5">
            <label htmlFor="auth-email" className="mb-1.5 block text-[13px] font-medium text-[var(--text-2)]">
              Email address
            </label>
            <input
              id="auth-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoFocus
              maxLength={MAX_EMAIL_LENGTH}
              placeholder="you@company.com"
              value={email}
              disabled={loading}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError(null);
              }}
              className={`w-full rounded-[var(--radius-md)] border px-3.5 py-2.5 text-[14px] outline-none transition-colors disabled:opacity-50 ${
                error
                  ? "border-[var(--danger)] bg-[var(--danger-light)] text-[var(--text)] focus:border-[var(--danger)]"
                  : "border-[var(--border)] bg-[var(--bg)] text-[var(--text)] hover:border-[var(--border-dark)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-light)]"
              }`}
            />
          </div>

          {error && (
            <p
              role="alert"
              className="mt-3 rounded-[var(--radius-sm)] border border-[var(--danger-border)] bg-[var(--danger-light)] px-3 py-2 text-[13px] text-[var(--danger)]"
            >
              {error}
            </p>
          )}

          <button type="submit" disabled={loading || !email.trim()} className="btn-primary mt-4 w-full !py-2.5">
            {loading ? (
              <>
                <Spinner size="sm" white />
                Sending code...
              </>
            ) : (
              "Send code"
            )}
          </button>

          <div className="my-5 flex items-center gap-3 text-[12px] text-[var(--text-3)]" aria-hidden="true">
            <span className="h-px flex-1 bg-[var(--border)]" />
            <span>or</span>
            <span className="h-px flex-1 bg-[var(--border)]" />
          </div>

          <div className="flex flex-col items-center gap-2.5">
            <GoogleSignInButton onAuthenticated={handleClose} />
            <GitHubSignInButton variant="modal" />
          </div>

          <p className="mt-5 text-center text-[12px] text-[var(--text-3)]">
            Eligible new accounts get $1 of free credit. No card needed.
          </p>
        </form>
      )}

      {step === "otp" && (
        <form onSubmit={handleOtpSubmit} noValidate>
          <p className="text-[14px] leading-relaxed text-[var(--text-2)]">
            We sent a 6-digit code to <span className="font-medium text-[var(--text)]">{email}</span>.{" "}
            <button
              type="button"
              onClick={handleChangeEmail}
              disabled={loading || resending}
              className="font-medium text-[var(--accent)] underline-offset-2 hover:underline disabled:opacity-50"
            >
              Change
            </button>
          </p>

          <div className="mt-5">
            <OtpInput
              ref={otpInputRef}
              value={otp}
              disabled={loading || resending || lockedOut}
              hasError={Boolean(error)}
              autoFocus
              onChange={(next) => {
                setOtp(next);
                if (error && !lockedOut) setError(null);
              }}
              onComplete={(code) => {
                if (!isExpired && !lockedOut) {
                  void submitVerification(code);
                }
              }}
            />
          </div>

          <div className="mt-3 flex items-center justify-between text-[13px]">
            <span
              className={`font-mono tabular-nums ${
                isExpired ? "text-[var(--danger)]" : "text-[var(--text-3)]"
              }`}
            >
              {isExpired ? "Code expired" : `Expires in ${formatCountdown(expirySeconds)}`}
            </span>

            <button
              type="button"
              onClick={() => void requestOTP(email, true)}
              disabled={resending || loading || resendSeconds > 0}
              className={`font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                lockedOut || isExpired
                  ? "text-[var(--accent)] underline-offset-2 hover:underline"
                  : "text-[var(--text-2)] hover:text-[var(--text)]"
              }`}
            >
              {resending ? "Sending..." : resendSeconds > 0 ? `Resend in ${resendSeconds}s` : "Resend code"}
            </button>
          </div>

          {error && (
            <p
              role="alert"
              className="mt-3 rounded-[var(--radius-sm)] border border-[var(--danger-border)] bg-[var(--danger-light)] px-3 py-2 text-[13px] text-[var(--danger)]"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || resending || lockedOut || isExpired || otp.length !== OTP_LENGTH}
            className="btn-primary mt-5 w-full !py-2.5"
          >
            {loading ? (
              <>
                <Spinner size="sm" white />
                Verifying...
              </>
            ) : (
              "Verify and continue"
            )}
          </button>
        </form>
      )}

      {step === "name" && (
        <form onSubmit={handleNameSubmit} noValidate>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--success-border)] bg-[var(--success-light)] px-2.5 py-1 text-[12px] font-medium text-[var(--success)]">
            <span aria-hidden="true">✓</span>
            <span>Email verified · {email}</span>
          </div>

          <p className="mt-3 text-[14px] leading-relaxed text-[var(--text-2)]">
            Finish setting up your account by entering your name.
          </p>

          <div className="mt-5">
            <label htmlFor="auth-name" className="mb-1.5 block text-[13px] font-medium text-[var(--text-2)]">
              Full name
            </label>
            <input
              id="auth-name"
              type="text"
              autoComplete="name"
              autoFocus
              maxLength={MAX_NAME_LENGTH}
              placeholder="e.g. Rohit Sharan"
              value={name}
              disabled={loading}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              className={`w-full rounded-[var(--radius-md)] border px-3.5 py-2.5 text-[14px] outline-none transition-colors disabled:opacity-50 ${
                error
                  ? "border-[var(--danger)] bg-[var(--danger-light)] text-[var(--text)] focus:border-[var(--danger)]"
                  : "border-[var(--border)] bg-[var(--bg)] text-[var(--text)] hover:border-[var(--border-dark)] focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent-light)]"
              }`}
            />
          </div>

          {error && (
            <p
              role="alert"
              className="mt-3 rounded-[var(--radius-sm)] border border-[var(--danger-border)] bg-[var(--danger-light)] px-3 py-2 text-[13px] text-[var(--danger)]"
            >
              {error}
            </p>
          )}

          <button type="submit" disabled={loading || !name.trim()} className="btn-primary mt-5 w-full !py-2.5">
            {loading ? (
              <>
                <Spinner size="sm" white />
                Creating account...
              </>
            ) : (
              "Create account"
            )}
          </button>
        </form>
      )}
    </Modal>
  );
}
