import { NextRequest } from "next/server";
import { proxyPublicPost } from "@/lib/server/publicProxy";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  return proxyPublicPost(
    request,
    "/auth/email/verify-otp",
    "Could not reach verification service. Please try again."
  );
}
