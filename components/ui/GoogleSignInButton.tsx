"use client";

import { GoogleOAuthProvider, GoogleLogin, type CredentialResponse } from "@react-oauth/google";
import { env } from "@/config/env";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/components/ui/Toast";
import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef, useState } from "react";
import Spinner from "@/components/ui/Spinner";

function GoogleSignInInner({
  label,
  onAuthenticated
}: {
  label?: string;
  onAuthenticated?: () => void;
}) {
  const { login } = useAuth();
  const { addToast } = useToast();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  // Google renders the button at a fixed pixel width (200–400). Fit it to the
  // container so it never overflows a narrow phone screen.
  const boxRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(300);
  useLayoutEffect(() => {
    const el = boxRef.current?.parentElement;
    if (!el) return;
    const fit = () => setWidth(Math.round(Math.max(200, Math.min(320, el.clientWidth || 300))));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  async function handleSuccess(response: CredentialResponse) {
    const idToken = response.credential;
    if (!idToken) {
      addToast("error", "Google sign-in failed: no credential received.");
      return;
    }

    setLoading(true);
    try {
      const user = await login(idToken);
      addToast("success", `Welcome, ${user.name || user.email}!`);
      onAuthenticated?.();
      router.push("/dashboard");
    } catch (err) {
      addToast("error", err instanceof Error ? err.message : "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function handleError() {
    addToast("error", "Google sign-in was cancelled or failed.");
  }

  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
          padding: "12px 24px",
          borderRadius: "var(--radius-sm)",
          background: "var(--ink)",
          color: "white",
          fontSize: 14,
          fontWeight: 500
        }}
      >
        <Spinner size="sm" white />
        Signing in...
      </div>
    );
  }

  return (
    <div ref={boxRef} className="max-w-full">
      <GoogleLogin
        onSuccess={handleSuccess}
        onError={handleError}
        text={label === "signin" ? "signin_with" : "continue_with"}
        shape="rectangular"
        theme="outline"
        size="large"
        width={String(width)}
      />
    </div>
  );
}

export default function GoogleSignInButton({
  label,
  onAuthenticated
}: {
  label?: string;
  onAuthenticated?: () => void;
}) {
  const clientId = env.googleClientId;

  if (!clientId) {
    return (
      <div
        style={{
          padding: "10px 16px",
          borderRadius: "var(--radius-sm)",
          border: "1px solid var(--border)",
          color: "var(--text-3)",
          fontSize: 13,
          textAlign: "center"
        }}
      >
        Google sign-in not configured (missing NEXT_PUBLIC_GOOGLE_CLIENT_ID)
      </div>
    );
  }

  return (
    <GoogleOAuthProvider clientId={clientId}>
      <GoogleSignInInner label={label} onAuthenticated={onAuthenticated} />
    </GoogleOAuthProvider>
  );
}
