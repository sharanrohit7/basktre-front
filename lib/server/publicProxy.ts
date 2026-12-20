import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { buildUpstreamUrl } from "@/lib/server/upstream";

export const MAX_PUBLIC_AUTH_BODY_BYTES = 4096;

/**
 * Reads a public auth POST body up to MAX_PUBLIC_AUTH_BODY_BYTES. Returns a
 * 413 NextResponse when the body exceeds the limit.
 */
export async function readBoundedBody(
  request: NextRequest
): Promise<{ rawBody: string } | { errorResponse: NextResponse }> {
  const declaredLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declaredLength) && declaredLength > MAX_PUBLIC_AUTH_BODY_BYTES) {
    return {
      errorResponse: NextResponse.json(
        { success: false, error: { code: "REQUEST_TOO_LARGE", message: "Request body exceeds the size limit." } },
        { status: 413 }
      )
    };
  }

  const rawBody = await request.text();
  if (Buffer.byteLength(rawBody, "utf8") > MAX_PUBLIC_AUTH_BODY_BYTES) {
    return {
      errorResponse: NextResponse.json(
        { success: false, error: { code: "REQUEST_TOO_LARGE", message: "Request body exceeds the size limit." } },
        { status: 413 }
      )
    };
  }

  return { rawBody };
}

/**
 * Posts a JSON payload to the Go gateway without forwarding caller
 * Authorization or identity headers, preserving status, Content-Type and
 * Retry-After.
 */
export async function forwardPublicPost(
  upstreamPath: string,
  rawBody: string,
  failureMessage: string
): Promise<NextResponse> {
  const target = buildUpstreamUrl(upstreamPath);
  try {
    const upstream = await fetch(target, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: rawBody,
      cache: "no-store"
    });
    const body = await upstream.text();
    const headers: Record<string, string> = {
      "Content-Type": upstream.headers.get("content-type") ?? "application/json",
      "Cache-Control": "no-store"
    };
    const retryAfter = upstream.headers.get("retry-after");
    if (retryAfter) {
      headers["Retry-After"] = retryAfter;
    }
    return new NextResponse(body, { status: upstream.status, headers });
  } catch (error) {
    console.error(`[basktre:proxy] ${failureMessage} (${target}):`, error);
    return NextResponse.json({ message: failureMessage }, { status: 502 });
  }
}

/**
 * Forwards an unauthenticated POST request (such as email OTP send/verify) to
 * the Go gateway, preserving status, Content-Type and Retry-After without
 * forwarding any caller Authorization or identity headers.
 */
export async function proxyPublicPost(
  request: NextRequest,
  upstreamPath: string,
  failureMessage: string
): Promise<NextResponse> {
  const parsed = await readBoundedBody(request);
  if ("errorResponse" in parsed) {
    return parsed.errorResponse;
  }
  return forwardPublicPost(upstreamPath, parsed.rawBody, failureMessage);
}
