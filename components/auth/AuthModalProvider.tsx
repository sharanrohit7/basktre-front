"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import AuthModal from "@/components/auth/AuthModal";

type Mode = "signin" | "signup";
type AuthModalContextValue = { openAuthModal: (mode?: Mode) => void };

const AuthModalContext = createContext<AuthModalContextValue | null>(null);

/**
 * One AuthModal for the whole app. Every sign-in or sign-up trigger opens this
 * instance, so Google Sign-In initialises once and the DOM holds one dialog.
 */
export function AuthModalProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<Mode>("signup");

  const openAuthModal = useCallback((next: Mode = "signup") => {
    setMode(next);
    setOpen(true);
  }, []);
  const value = useMemo(() => ({ openAuthModal }), [openAuthModal]);

  return (
    <AuthModalContext.Provider value={value}>
      {children}
      <AuthModal open={open} onClose={() => setOpen(false)} mode={mode} />
    </AuthModalContext.Provider>
  );
}

export function useAuthModal(): AuthModalContextValue {
  const ctx = useContext(AuthModalContext);
  if (!ctx) throw new Error("useAuthModal must be used inside AuthModalProvider");
  return ctx;
}
