import "server-only";
import { timingSafeEqual } from "crypto";
import type { NextRequest } from "next/server";

export const GITHUB_OAUTH_COOKIE = "basktre_github_oauth";
export const GITHUB_OAUTH_MAX_AGE_SECONDS = 300;
export const GITHUB_CALLBACK_PATH = "/auth/github/callback";
export const GITHUB_AUTHORIZE_URL = "https://github.com/login/oauth/authorize";
export const GITHUB_SCOPES = "read:user user:email";

export interface GitHubOAuthCookiePayload {
  state: string;
  code_verifier: string;
}

export function resolveGitHubRedirectUri(request: NextRequest): string {
  const explicit = process.env.GITHUB_REDIRECT_URI?.trim();
  if (explicit) {
    return explicit;
  }
  const appOrigin = (process.env.NEXT_PUBLIC_APP_URL?.trim() || request.nextUrl.origin).replace(/\/+$/, "");
  return `${appOrigin}${GITHUB_CALLBACK_PATH}`;
}

export function githubOAuthCookieOptions(maxAge: number) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    maxAge,
    secure: process.env.NODE_ENV === "production"
  };
}

export function encodeOAuthCookie(payload: GitHubOAuthCookiePayload): string {
  return Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
}

export function decodeOAuthCookie(raw: string | undefined): GitHubOAuthCookiePayload | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(Buffer.from(raw, "base64url").toString("utf8"));
    if (
      parsed &&
      typeof parsed.state === "string" &&
      parsed.state.length >= 16 &&
      typeof parsed.code_verifier === "string" &&
      parsed.code_verifier.length >= 32
    ) {
      return { state: parsed.state, code_verifier: parsed.code_verifier };
    }
    return null;
  } catch {
    return null;
  }
}

export function isSafeStateMatch(expected: string, actual: string): boolean {
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(actual, "utf8");
  if (a.byteLength === 0 || a.byteLength !== b.byteLength) {
    return false;
  }
  return timingSafeEqual(a, b);
}
