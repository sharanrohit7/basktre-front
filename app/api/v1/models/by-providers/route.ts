import { NextRequest, NextResponse } from "next/server";
import { buildUpstreamUrl } from "@/lib/server/upstream";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const authorization = request.headers.get("authorization");
  if (!authorization) {
    return NextResponse.json({ message: "Authentication required." }, { status: 401 });
  }

  const rawTags = request.nextUrl.searchParams.getAll("provider_tags");
  const normalizedTags = Array.from(
    new Set(
      rawTags
        .flatMap((entry) => entry.split(","))
        .map((tag) => tag.trim().toLowerCase())
        .filter(Boolean)
    )
  );

  if (normalizedTags.length === 0) {
    return NextResponse.json({ message: "Query param 'provider_tags' is required." }, { status: 400 });
  }

  try {
    const query = new URLSearchParams({ provider_tags: normalizedTags.join(",") });
    const upstream = await fetch(`${buildUpstreamUrl("/models/by-providers")}?${query.toString()}`, {
      headers: { Authorization: authorization },
      cache: "no-store"
    });
    const body = await upstream.text();
    return new NextResponse(body, {
      status: upstream.status,
      headers: { "Content-Type": upstream.headers.get("content-type") ?? "application/json" }
    });
  } catch (error) {
    console.error("[basktre:proxy] Models by providers lookup failed:", error);
    return NextResponse.json({ message: "Could not reach models API." }, { status: 502 });
  }
}
