import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { buildUpstreamUrl } from "@/lib/server/upstream";

/**
 * Forwards an authenticated dashboard request to the Go gateway and returns
 * the upstream status, body and content type unchanged. Requests without an
 * Authorization header get a 401 without reaching the gateway; a failed fetch
 * becomes a 502 with a `{ message }` body.
 */
export async function proxyAuthenticated(
  request: NextRequest,
  upstreamPath: string,
  failureMessage: string
): Promise<NextResponse> {
  const authorization = request.headers.get("authorization");
  if (!authorization) {
    return NextResponse.json({ message: "Authentication required." }, { status: 401 });
  }

  const headers: Record<string, string> = { Authorization: authorization };
  const init: RequestInit = { method: request.method, headers, cache: "no-store" };
  if (request.method !== "GET" && request.method !== "HEAD" && request.method !== "DELETE") {
    headers["Content-Type"] = "application/json";
    init.body = await request.text();
  }

  const target = buildUpstreamUrl(upstreamPath);
  try {
    const upstream = await fetch(target, init);
    const body = await upstream.text();
    return new NextResponse(body, {
      status: upstream.status,
      headers: { "Content-Type": upstream.headers.get("content-type") ?? "application/json" }
    });
  } catch (error) {
    console.error(`[basktre:proxy] ${failureMessage} (${target}):`, error);
    return NextResponse.json({ message: failureMessage }, { status: 502 });
  }
}
