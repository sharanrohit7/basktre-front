"use client";

import { useState } from "react";
import GoogleSignInButton from "@/components/ui/GoogleSignInButton";
import GitHubSignInButton from "@/components/auth/GitHubSignInButton";
import AuthModal from "@/components/auth/AuthModal";

interface AuthButtonsProps {
  variant?: "light" | "card" | "dark";
}

function MailIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <rect x="1.75" y="3.25" width="12.5" height="9.5" rx="1.75" stroke="currentColor" strokeWidth="1.4" />
      <path d="M2.5 4.25L8 8.5l5.5-4.25" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function AuthButtons({ variant = "light" }: AuthButtonsProps) {
  const [open, setOpen] = useState(false);

  const emailBtnClass =
    variant === "dark"
      ? "inline-flex h-[40px] items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-white px-5 text-[14px] font-medium text-[var(--ink)] transition-colors hover:bg-white/90"
      : variant === "card"
        ? "btn-primary h-[40px] w-full !rounded-[var(--radius-sm)]"
        : "btn-primary h-[40px] !rounded-[var(--radius-sm)] !px-5";

  const wrapperClass =
    variant === "card"
      ? "flex flex-col items-stretch gap-2.5"
      : variant === "dark"
        ? "flex flex-col items-start gap-2.5"
        : "flex flex-wrap items-center gap-3";

  return (
    <>
      <div className={wrapperClass}>
        <button type="button" onClick={() => setOpen(true)} className={emailBtnClass}>
          <MailIcon />
          <span>Continue with email</span>
        </button>
        <GitHubSignInButton variant={variant} />
        <GoogleSignInButton />
      </div>
      <AuthModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
