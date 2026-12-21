"use client";

import { AuthProvider } from "@/lib/auth";
import { ToastProvider } from "@/components/ui/Toast";
import { AuthModalProvider } from "@/components/auth/AuthModalProvider";

/**
 * Client-side providers wrapping the entire app.
 * AuthProvider + ToastProvider must be client components. AuthModalProvider
 * sits inside both because the modal uses auth and toasts.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <ToastProvider>
        <AuthModalProvider>{children}</AuthModalProvider>
      </ToastProvider>
    </AuthProvider>
  );
}
