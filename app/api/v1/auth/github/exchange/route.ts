import { NextRequest, NextResponse } from "next/server";
import { forwardPublicPost, readBoundedBody } from "@/lib/server/publicProxy";
import {
  GITHUB_OAUTH_COOKIE,
  decodeOAuthCookie,
  githubOAuthCookieOptions,
  isSafeStateMatch,
  resolveGitHubRedirectUri
} from "@/lib/server/githubOAuth";

export const dynamic = "force-dynamic";

const MAX_CODE_LENGTH = 512;
const MAX_STATE_LENGTH = 256;

function clearOAuthCookie(response: NextResponse): NextResponse {
  response.cookies.set(GITHUB_OAUTH_COOKIE, "", githubOAuthCookieOptions(0));
  response.headers.set("Cache-Control", "no-store");
  return response;
}

function isValidTokenField(value: unknown, maxLength: number): value is string {
  if (typeof value !== "string") return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > maxLength) return false;
  for (let i = 0; i < trimmed.length; i += 1) {
    const code = trimmed.charCodeAt(i);
    if (code < 0x20 || code === 0x7f) return false;
  }
  return true;
}

export async function POST(request: NextRequest) {
  const cookiePayload = decodeOAuthCookie(request.cookies.get(GITHUB_OAUTH_COOKIE)?.value);

  const bounded = await readBoundedBody(request);
  if ("errorResponse" in bounded) {
    return clearOAuthCookie(bounded.errorResponse);
  }

  let body: { code?: unknown; state?: unknown };
  try {
    body = JSON.parse(bounded.rawBody);
  } catch {
    return clearOAuthCookie(
      NextResponse.json(
        { success: false, error: { code: "INVALID_REQUEST", message: "Invalid JSON request body." } },
        { status: 400 }
      )
    );
  }

  if (!isValidTokenField(body?.code, MAX_CODE_LENGTH) || !isValidTokenField(body?.state, MAX_STATE_LENGTH)) {
    return clearOAuthCookie(
      NextResponse.json(
        { success: false, error: { code: "INVALID_REQUEST", message: "Missing or invalid OAuth code or state." } },
        { status: 400 }
      )
    );
  }

  if (!cookiePayload || !isSafeStateMatch(cookiePayload.state, body.state)) {
    return clearOAuthCookie(
      NextResponse.json(
        {
          success: false,
          error: {
            code: "INVALID_OAUTH_STATE",
            message: "GitHub sign-in session expired or did not match. Please try again."
          }
        },
        { status: 400 }
      )
    );
  }

  const upstreamPayload = JSON.stringify({
    code: body.code,
    code_verifier: cookiePayload.code_verifier,
    redirect_uri: resolveGitHubRedirectUri(request)
  });

  const response = await forwardPublicPost(
    "/auth/github/exchange",
    upstreamPayload,
    "Could not reach GitHub sign-in service. Please try again."
  );
  return clearOAuthCookie(response);
}
