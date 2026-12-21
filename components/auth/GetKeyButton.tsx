"use client";

import { useState } from "react";
import Link from "next/link";
import AuthModal from "@/components/auth/AuthModal";
import { useAuth } from "@/lib/auth";

/**
 * One primary sign-up action. Email, GitHub and Google all live in the modal,
 * so the page shows a single clear call to action.
 */
export default function GetKeyButton({ tone = "ink", label = "Get an API key" }: { tone?: "ink" | "white"; label?: string }) {
  const [open, setOpen] = useState(false);
  const auth = useAuthSafe();
  const cls =
    tone === "white"
      ? "inline-flex h-11 items-center justify-center rounded-[var(--radius-md)] bg-white px-5 text-[15px] font-semibold text-[var(--ink)] transition-colors hover:bg-white/90"
      : "btn-primary h-11 !px-5 !text-[15px]";

  if (auth?.isAuthenticated) {
    return (
      <Link href="/dashboard/api-keys" className={cls}>
        Open your API keys
      </Link>
    );
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={cls}>
        {label}
      </button>
      <AuthModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}

function useAuthSafe() {
  try {
    return useAuth();
  } catch {
    return null;
  }
}
