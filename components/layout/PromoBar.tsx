"use client";

import { useAuth } from "@/lib/auth";
import Link from "next/link";

/** Launch offer strip, shown only to signed-out visitors. */
export default function PromoBar() {
  const auth = useAuthSafe();

  if (auth?.isAuthenticated) return null;

  return (
    <div className="relative z-[110] border-b border-[var(--accent-border)] bg-[var(--accent-light)] px-4 py-2 text-center text-[13px] text-[var(--text-2)]">
      <Link href="/#start-building" className="group inline-flex flex-wrap items-center justify-center gap-x-2">
        <span>
          <strong className="font-semibold text-[var(--text)]">$1 of free credit</strong> for new accounts, or $0 with your own keys.
        </span>
        <span className="font-medium text-[var(--accent)] underline-offset-4 group-hover:underline">Claim your credit</span>
      </Link>
    </div>
  );
}

function useAuthSafe() {
  try {
    return useAuth();
  } catch {
    return null;
  }
}
