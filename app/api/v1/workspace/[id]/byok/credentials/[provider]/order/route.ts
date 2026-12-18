import { NextRequest } from "next/server";
import { proxyAuthenticated } from "@/lib/server/proxy";

export const dynamic = "force-dynamic";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; provider: string }> }
) {
  const { id, provider } = await params;
  return proxyAuthenticated(
    request,
    `/workspace/${encodeURIComponent(id)}/byok/credentials/${encodeURIComponent(provider)}/order`,
    "Could not reach BYOK credential API."
  );
}
