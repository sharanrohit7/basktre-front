import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-12-14T00:00:00.000Z");
  const paths = [
    "",
    "/about",
    "/docs",
    "/docs/quickstart",
    "/docs/coding-agents",
    "/docs/rate-limits",
    "/docs/billing",
    "/docs/interrupted-streams",
    "/docs/fallback",
    "/docs/byok",
    "/docs/caching",
    "/docs/reasoning",
    "/changelog",
    "/privacy",
    "/terms",
    "/openrouter-alternative",
    "/llm-api-pricing",
    "/llm-api-cost-calculator",
    "/llm-router",
    "/unified-llm-api",
    "/privacy/no-logging"
  ];
  return paths.map((path) => ({
    url: `${siteConfig.url}${path}`,
    lastModified,
    changeFrequency: path.includes("pricing") || path === "/changelog" ? "daily" : "monthly",
    priority: path === "" ? 1 : path === "/openrouter-alternative" ? 0.9 : path === "/privacy" || path === "/terms" ? 0.5 : 0.8,
  }));
}
