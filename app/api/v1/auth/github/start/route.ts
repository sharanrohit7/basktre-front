import { createHash, randomBytes } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  GITHUB_AUTHORIZE_URL,
  GITHUB_CALLBACK_PATH,
  GITHUB_OAUTH_COOKIE,
  GITHUB_OAUTH_MAX_AGE_SECONDS,
  GITHUB_SCOPES,
  encodeOAuthCookie,
  githubOAuthCookieOptions,
  resolveGitHubRedirectUri
} from "@/lib/server/githubOAuth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const clientId = process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID?.trim();
  if (!clientId) {
    const errorUrl = new URL(GITHUB_CALLBACK_PATH, request.nextUrl.origin);
    errorUrl.searchParams.set("error", "github_not_configured");
    const response = NextResponse.redirect(errorUrl, 302);
    response.headers.set("Cache-Control", "no-store");
    return response;
  }

  const state = randomBytes(32).toString("base64url");
  const codeVerifier = randomBytes(32).toString("base64url");
  const codeChallenge = createHash("sha256").update(codeVerifier).digest("base64url");
  const redirectUri = resolveGitHubRedirectUri(request);

  const authorizeUrl = new URL(GITHUB_AUTHORIZE_URL);
  authorizeUrl.searchParams.set("client_id", clientId);
  authorizeUrl.searchParams.set("redirect_uri", redirectUri);
  authorizeUrl.searchParams.set("scope", GITHUB_SCOPES);
  authorizeUrl.searchParams.set("state", state);
  authorizeUrl.searchParams.set("code_challenge", codeChallenge);
  authorizeUrl.searchParams.set("code_challenge_method", "S256");

  const response = NextResponse.redirect(authorizeUrl, 302);
  response.headers.set("Cache-Control", "no-store");
  response.cookies.set(
    GITHUB_OAUTH_COOKIE,
    encodeOAuthCookie({ state, code_verifier: codeVerifier }),
    githubOAuthCookieOptions(GITHUB_OAUTH_MAX_AGE_SECONDS)
  );
  return response;
}
