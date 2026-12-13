import { NextRequest } from "next/server";
import { proxyAuthenticated } from "@/lib/server/proxy";

export const dynamic = "force-dynamic";

async function proxy(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const upstreamPath = path.map((segment) => encodeURIComponent(segment)).join("/");
  const { search } = new URL(request.url);
  return proxyAuthenticated(request, `/billing/${upstreamPath}${search}`, "Could not reach the billing service.");
}

export const GET = proxy;
export const POST = proxy;
