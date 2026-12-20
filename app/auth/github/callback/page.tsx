"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import Spinner from "@/components/ui/Spinner";
import { useToast } from "@/components/ui/Toast";
import { exchangeGitHubCode } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { GitHubExchangeResponse } from "@/types";

const FRIENDLY_ERRORS: Record<string, string> = {
  access_denied: "GitHub sign-in was cancelled.",
  github_not_configured: "GitHub sign-in is not configured in this environment yet.",
  temporarily_unavailable: "GitHub sign-in is temporarily unavailable. Please try again."
};

function GitHubCallbackInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { loginWithSession } = useAuth();
  const { addToast } = useToast();
  const exchangePromiseRef = useRef<Promise<GitHubExchangeResponse> | null>(null);
  const completedRef = useRef(false);
  const failedRef = useRef(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (completedRef.current || failedRef.current) return;

    // Store the single in-flight promise on a ref before clearing the URL so
    // React 18 StrictMode's unmount/remount (and Next.js's patched replaceState
    // updating useSearchParams) attaches to the same request instead of
    // dropping it, double-POSTing, or seeing cleared query params as missing.
    if (!exchangePromiseRef.current) {
      const oauthError = searchParams.get("error");
      if (oauthError) {
        failedRef.current = true;
        window.history.replaceState({}, "", window.location.pathname);
        setError(FRIENDLY_ERRORS[oauthError] ?? "GitHub sign-in failed. Please try again.");
        return;
      }

      const code = searchParams.get("code")?.trim();
      const state = searchParams.get("state")?.trim();
      if (!code || !state) {
        failedRef.current = true;
        setError("GitHub sign-in response was missing required parameters. Please try again.");
        return;
      }

      window.history.replaceState({}, "", window.location.pathname);
      exchangePromiseRef.current = exchangeGitHubCode(code, state);
    }

    let cancelled = false;
    void exchangePromiseRef.current
      .then(async (res) => {
        const token = res?.data?.token;
        const user = res?.data?.user;
        if (!token || !user?.id) {
          throw new Error("GitHub sign-in returned an incomplete session response.");
        }
        if (cancelled) return;
        completedRef.current = true;
        await loginWithSession(token, user);
        if (cancelled) return;
        addToast(
          "success",
          res.data.is_new_user
            ? `Account created. Welcome, ${user.name || user.email}!`
            : `Welcome back, ${user.name || user.email}!`
        );
        router.replace("/dashboard");
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        failedRef.current = true;
        setError(
          err instanceof Error && err.message
            ? err.message
            : "Could not complete GitHub sign-in. Please try again."
        );
      });

    return () => {
      cancelled = true;
    };
  }, [searchParams, loginWithSession, addToast, router]);

  if (error) {
    return (
      <div className="w-full max-w-[420px] rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-7 shadow-sm">
        <div className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--danger-border)] bg-[var(--danger-light)] text-[var(--danger)]" aria-hidden="true">
          !
        </div>
        <h1 className="mt-4 text-[18px] font-semibold text-[var(--text)]">GitHub sign-in failed</h1>
        <p role="alert" className="mt-2 text-[14px] leading-relaxed text-[var(--text-2)]">
          {error}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link href="/" className="btn-primary !rounded-[var(--radius-sm)] !px-4 !py-2 text-[14px]">
            Back to home
          </Link>
          <a
            href="/api/v1/auth/github/start"
            className="inline-flex h-[38px] items-center justify-center rounded-[var(--radius-sm)] border border-[var(--border)] bg-[var(--bg)] px-4 text-[14px] font-medium text-[var(--text)] transition-colors hover:border-[var(--border-dark)]"
          >
            Try again
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[420px] rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-7 text-center shadow-sm">
      <div className="flex justify-center">
        <Spinner size="default" />
      </div>
      <h1 className="mt-4 text-[18px] font-semibold text-[var(--text)]">Signing you in with GitHub</h1>
      <p className="mt-2 text-[14px] text-[var(--text-2)]">
        Verifying your account and redirecting to your dashboard...
      </p>
    </div>
  );
}

export default function GitHubCallbackPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--bg)] px-4 py-12">
      <Suspense
        fallback={
          <div className="w-full max-w-[420px] rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-7 text-center shadow-sm">
            <div className="flex justify-center">
              <Spinner size="default" />
            </div>
            <h1 className="mt-4 text-[18px] font-semibold text-[var(--text)]">Completing sign-in...</h1>
          </div>
        }
      >
        <GitHubCallbackInner />
      </Suspense>
    </main>
  );
}
