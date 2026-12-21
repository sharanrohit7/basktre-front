"use client";

import Link from "next/link";
import { useAuthModal } from "@/components/auth/AuthModalProvider";
import { useAuth } from "@/lib/auth";

type Props = {
  label?: string;
  /** Shorter label below the sm breakpoint. */
  mobileLabel?: string;
  mode?: "signin" | "signup";
  /** primary: graphite button. ghost: text button. white: for dark sections. */
  variant?: "primary" | "ghost" | "white";
  size?: "md" | "sm";
  className?: string;
};

/**
 * Opens the shared auth modal in place (email OTP, Google, GitHub), so pages
 * never navigate away to sign up. Signed-in users get a link to their API keys.
 */
export default function GetKeyButton({
  label = "Get an API key",
  mobileLabel,
  mode = "signup",
  variant = "primary",
  size = "md",
  className = ""
}: Props) {
  const { openAuthModal } = useAuthModal();
  const auth = useAuthSafe();

  const sizing = size === "sm" ? "h-9 px-3.5 text-[14px] sm:px-4" : "h-11 px-5 text-[15px]";
  const look =
    variant === "white"
      ? "rounded-[var(--radius-md)] bg-white font-semibold text-[var(--ink)] hover:bg-white/90"
      : variant === "ghost"
        ? "rounded-md font-medium text-[var(--text-2)] hover:bg-[var(--surface-sunken)] hover:text-[var(--text)]"
        : "rounded-[var(--radius-md)] bg-[var(--ink)] font-medium text-white hover:bg-[var(--ink-hover)]";
  const cls = `inline-flex items-center justify-center whitespace-nowrap transition-colors ${sizing} ${look} ${className}`;

  const text = mobileLabel ? (
    <>
      <span className="sm:hidden">{mobileLabel}</span>
      <span className="hidden sm:inline">{label}</span>
    </>
  ) : (
    label
  );

  if (auth?.isAuthenticated) {
    return mode === "signin" ? (
      <Link href="/dashboard" className={cls}>
        {text}
      </Link>
    ) : (
      <Link href="/dashboard/api-keys" className={cls}>
        Open your API keys
      </Link>
    );
  }

  return (
    <button type="button" onClick={() => openAuthModal(mode)} className={cls} aria-haspopup="dialog">
      {text}
    </button>
  );
}

function useAuthSafe() {
  try {
    return useAuth();
  } catch {
    return null;
  }
}
