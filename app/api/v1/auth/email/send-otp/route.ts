import { NextRequest } from "next/server";
import { proxyPublicPost } from "@/lib/server/publicProxy";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  return proxyPublicPost(
    request,
    "/auth/email/send-otp",
    "Could not reach email verification service. Please try again."
  );
}
