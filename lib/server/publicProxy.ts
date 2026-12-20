import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { buildUpstreamUrl } from "@/lib/server/upstream";

const MAX_PUBLIC_AUTH_BODY_BYTES = 4096;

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
  const declaredLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(declaredLength) && declaredLength > MAX_PUBLIC_AUTH_BODY_BYTES) {
    return NextResponse.json(
      { success: false, error: { code: "REQUEST_TOO_LARGE", message: "Request body exceeds the size limit." } },
      { status: 413 }
    );
  }

  const rawBody = await request.text();
  if (Buffer.byteLength(rawBody, "utf8") > MAX_PUBLIC_AUTH_BODY_BYTES) {
    return NextResponse.json(
      { success: false, error: { code: "REQUEST_TOO_LARGE", message: "Request body exceeds the size limit." } },
      { status: 413 }
    );
  }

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
      "Content-Type": upstream.headers.get("content-type") ?? "application/json"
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
