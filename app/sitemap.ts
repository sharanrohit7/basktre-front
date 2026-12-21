import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { GUIDES } from "@/lib/guides";

type Entry = { path: string; updated: string; priority?: number; changeFrequency?: MetadataRoute.Sitemap[number]["changeFrequency"] };

/** Update `updated` when a page's content changes, so crawlers re-fetch only what changed. */
const PAGES: Entry[] = [
  { path: "", updated: "2026-12-21", priority: 1, changeFrequency: "weekly" },
  { path: "/guides", updated: "2026-12-21", priority: 0.9, changeFrequency: "weekly" },
  { path: "/byok-llm-gateway", updated: "2026-12-21", priority: 0.9 },
  { path: "/upi-llm-api", updated: "2026-12-21", priority: 0.9 },
  { path: "/card-declined-fix", updated: "2026-12-21", priority: 0.8 },
  { path: "/openrouter-alternative", updated: "2026-12-21", priority: 0.9 },
  { path: "/litellm-alternative", updated: "2026-12-21", priority: 0.8 },
  { path: "/llm-api-pricing", updated: "2026-12-21", priority: 0.8, changeFrequency: "daily" },
  { path: "/llm-api-cost-calculator", updated: "2026-12-21", priority: 0.7, changeFrequency: "daily" },
  { path: "/llm-router", updated: "2026-12-21", priority: 0.7 },
  { path: "/unified-llm-api", updated: "2026-12-21", priority: 0.7 },
  { path: "/privacy/no-logging", updated: "2026-12-21", priority: 0.7 },
  { path: "/docs", updated: "2026-12-21", priority: 0.8, changeFrequency: "weekly" },
  { path: "/docs/quickstart", updated: "2026-12-21", priority: 0.8 },
  { path: "/docs/billing", updated: "2026-12-21", priority: 0.7 },
  { path: "/docs/byok", updated: "2026-12-14", priority: 0.7 },
  { path: "/docs/fallback", updated: "2026-12-14", priority: 0.6 },
  { path: "/docs/rate-limits", updated: "2026-12-14", priority: 0.6 },
  { path: "/docs/interrupted-streams", updated: "2026-12-14", priority: 0.6 },
  { path: "/docs/caching", updated: "2026-12-14", priority: 0.6 },
  { path: "/docs/reasoning", updated: "2026-12-14", priority: 0.6 },
  { path: "/changelog", updated: "2026-12-21", priority: 0.5, changeFrequency: "weekly" },
  { path: "/about", updated: "2026-12-21", priority: 0.5 },
  { path: "/privacy", updated: "2026-12-14", priority: 0.3, changeFrequency: "yearly" },
  { path: "/terms", updated: "2026-12-14", priority: 0.3, changeFrequency: "yearly" }
];

export default function sitemap(): MetadataRoute.Sitemap {
  const guides: Entry[] = GUIDES.map((g) => ({ path: `/guides/${g.slug}`, updated: g.updated, priority: 0.8 }));
  return [...PAGES, ...guides].map((e) => ({
    url: `${siteConfig.url}${e.path}`,
    lastModified: new Date(`${e.updated}T00:00:00.000Z`),
    changeFrequency: e.changeFrequency ?? "monthly",
    priority: e.priority ?? 0.6
  }));
}
