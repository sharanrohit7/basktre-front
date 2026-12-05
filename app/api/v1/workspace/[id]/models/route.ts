import { NextRequest } from "next/server";
import { proxyAuthenticated } from "@/lib/server/proxy";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return proxyAuthenticated(request, `/workspace/${encodeURIComponent(id)}/models`, "Could not reach workspace models API.");
}
