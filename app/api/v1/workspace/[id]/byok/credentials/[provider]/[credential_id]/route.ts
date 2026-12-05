import { NextRequest } from "next/server";
import { proxyAuthenticated } from "@/lib/server/proxy";

export const dynamic = "force-dynamic";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; provider: string; credential_id: string }> }
) {
  const { id, provider, credential_id } = await params;
  return proxyAuthenticated(
    request,
    `/workspace/${encodeURIComponent(id)}/byok/credentials/${encodeURIComponent(provider)}/${encodeURIComponent(credential_id)}`,
    "Could not reach BYOK credential API."
  );
}
