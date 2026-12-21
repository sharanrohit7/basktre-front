import { llmsFullTxt } from "@/lib/llms";
import { getProviders } from "@/lib/server/pricing";

// Rebuilt hourly so the model list follows the live catalog.
export const revalidate = 3600;

export async function GET() {
  return new Response(llmsFullTxt(await getProviders()), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=3600" }
  });
}
