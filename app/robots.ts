import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";

const PRIVATE = ["/dashboard", "/dashboard/", "/api", "/api/", "/auth/"];

/**
 * Search and AI crawlers we explicitly welcome. A named group replaces the
 * `*` group for that bot, so each one repeats the private paths.
 * Google-Extended is a control token (no crawler of its own) for Google AI
 * grounding and training; listing it allows Google's AI fetches of /docs.
 */
const AI_AND_SEARCH_BOTS = [
  "Googlebot",
  "Google-Extended",
  "Bingbot",
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-User",
  "Claude-SearchBot",
  "anthropic-ai",
  "PerplexityBot",
  "Perplexity-User",
  "Applebot",
  "Applebot-Extended",
  "DuckAssistBot",
  "Meta-ExternalAgent",
  "CCBot"
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: AI_AND_SEARCH_BOTS, allow: ["/", "/docs", "/docs/", "/llms.txt", "/llms-full.txt"], disallow: PRIVATE },
      { userAgent: "*", allow: "/", disallow: PRIVATE }
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url
  };
}
