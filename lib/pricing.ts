import type { Provider, ProvidersResponse } from "@/types";

function isProvider(value: unknown): value is Provider {
  if (!value || typeof value !== "object") return false;
  const p = value as Record<string, unknown>;
  if (
    typeof p.name !== "string" ||
    typeof p.tag !== "string" ||
    typeof p.input_cost_per_1m !== "number" ||
    !Number.isFinite(p.input_cost_per_1m) ||
    p.input_cost_per_1m < 0 ||
    typeof p.output_cost_per_1m !== "number" ||
    !Number.isFinite(p.output_cost_per_1m) ||
    p.output_cost_per_1m < 0
  ) {
    return false;
  }
  if (p.is_tools_supported !== undefined && typeof p.is_tools_supported !== "boolean") {
    return false;
  }
  if (
    p.capabilities !== undefined &&
    (p.capabilities === null || typeof p.capabilities !== "object" || Array.isArray(p.capabilities))
  ) {
    return false;
  }
  return true;
}

export function normalizeProviders(value: unknown): Provider[] {
  const payload = value as Partial<ProvidersResponse> | null;
  return Array.isArray(payload?.data) ? payload.data.filter(isProvider) : [];
}

export function formatPrice(value: number): string {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: value < 0.01 ? 6 : 2 }).format(value);
}

export function providerBrand(tag: string): string {
  if (/^(gpt|o\d|chatgpt)/.test(tag)) return "OpenAI";
  if (tag.startsWith("claude")) return "Anthropic";
  if (/^(gemini|gemma)/.test(tag)) return "Google";
  if (tag.startsWith("llama")) return "Meta";
  if (tag.startsWith("deepseek")) return "DeepSeek";
  if (tag.startsWith("qwen")) return "Qwen";
  return "Other";
}

export function estimateCost(provider: Provider, inputTokens: number, outputTokens: number, requests: number) {
  const usageCost = ((inputTokens / 1_000_000) * provider.input_cost_per_1m + (outputTokens / 1_000_000) * provider.output_cost_per_1m) * requests;
  const topUpFee = usageCost * 0.04;
  const total = usageCost + topUpFee;
  return { usageCost, topUpFee, total };
}

const FEATURED_MODEL_FAMILIES = ["gpt-5", "gpt-4o", "claude-sonnet", "claude-haiku", "gemini", "deepseek", "llama", "qwen"];

export function selectFeaturedProviders(providers: Provider[], limit = 10): Provider[] {
  const selected: Provider[] = [];
  const used = new Set<string>();
  for (const family of FEATURED_MODEL_FAMILIES) {
    const provider = providers.find((item) => item.tag.toLowerCase().includes(family));
    if (provider && !used.has(provider.tag)) { selected.push(provider); used.add(provider.tag); }
  }
  for (const provider of providers) {
    if (selected.length >= limit) break;
    if (!used.has(provider.tag)) { selected.push(provider); used.add(provider.tag); }
  }
  return selected.slice(0, limit);
}

const BRAND_COLOR: Record<string, string> = {
  OpenAI: "var(--p-openai)",
  Anthropic: "var(--p-anthropic)",
  Google: "var(--p-google)",
  Meta: "var(--p-meta)",
  DeepSeek: "var(--p-deepseek)",
  Qwen: "var(--p-qwen)"
};

/** The provider's line colour, used wherever that provider appears. */
export function brandColor(brand: string): string {
  return BRAND_COLOR[brand] ?? "var(--p-other)";
}

export function providerColor(tag: string): string {
  return brandColor(providerBrand(tag.toLowerCase()));
}
