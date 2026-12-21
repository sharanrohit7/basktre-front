import { GUIDES, UNTESTED_GUIDES } from "@/lib/guides";
import { BYOK_LIMITS, TOPUP, TOPUP_EXAMPLE } from "@/lib/facts";
import { plain } from "@/components/seo/RichText";
import { formatPrice } from "@/lib/pricing";
import type { Provider } from "@/types";

const SITE = "https://basktre.in";

/** Short summary for /llms.txt (llmstxt.org format). */
export function llmsTxt(): string {
  return `# Basktre

> Streaming LLM gateway for coding agents and apps. One key for OpenAI, Anthropic and DeepSeek models through OpenAI-compatible and Anthropic-compatible endpoints. Bring your own provider keys for $0, or prepay a USD wallet with INR top-ups over UPI. Prompt and response bodies are never stored.

## Facts

- OpenAI-compatible base URL: \`https://api.basktre.in/v1\` (\`/chat/completions\`, \`/responses\`, \`/models\`). Bearer auth.
- Anthropic-compatible base URL: \`https://api.basktre.in\` (\`/v1/messages\`, \`/v1/messages/count_tokens\`). \`x-api-key\` or Bearer, plus \`anthropic-version\`.
- Streaming-only: inference requests must set \`"stream": true\`; non-streaming requests return HTTP 400. \`/v1/responses\` is stateless (no \`store: true\`, \`previous_response_id\` or \`item_reference\`).
- Live providers: OpenAI, Anthropic and DeepSeek only.
- Supported: text input, text and tool-call output, tool choice, parallel tool calls, fallback chains (up to 3 per model), BYOK key failover (up to 3 keys per provider), \`model: "auto"\` (managed workspaces only), prompt caching, reasoning controls, web search, structured output.
- Not supported: image or vision input, audio, voice, video, image generation.
- Logging: prompt and response bodies are not stored. Kept for billing: token counts, cost, model, status, latency, timestamp, key id.
- Coding agent setup guides: Claude Code, Codex CLI, OpenCode, Aider, Cline CLI, DeepSeek Harness. Each guide states the month it was last tested. Setup notes for the Cline and Roo Code editor extensions are untested.
- BYOK: $0 from Basktre, no monthly call cap; ${BYOK_LIMITS.requestsPerMinute} requests/min and ${BYOK_LIMITS.concurrentStreams} concurrent streams per workspace.
- Managed billing: USD wallet at listed per-token prices with zero token markup. $1 free credit for eligible new users, no card.
- Top-ups: paid in INR through Cashfree, UPI live. ${TOPUP.platformFeePct}% platform fee, ${TOPUP.gstPct}% GST on credit plus fee, ${TOPUP.fxSpreadPct}% FX spread on the USD conversion. GST invoices on request, issued manually.

## Coding agent guides

${GUIDES.map((g) => `- [${g.name}](${SITE}/guides/${g.slug}): ${plain(g.description)}`).join("\n")}
- [All guides, incl. untested editor extensions](${SITE}/guides)

## Docs

- [Quickstart](${SITE}/docs/quickstart): First streaming request in Python, TypeScript or curl.
- [API reference](${SITE}/docs): Endpoints, headers, parameters and error formats.
- [Billing, fee & GST](${SITE}/docs/billing): Wallet holds, settlement and the INR top-up calculation.
- [BYOK](${SITE}/docs/byok): Encrypted provider keys, priority order and key failover.
- [Fallback](${SITE}/docs/fallback): Fallback chains and routing headers.
- [Rate limits](${SITE}/docs/rate-limits): Per-minute, concurrency and timeout limits.
- [Prompt caching](${SITE}/docs/caching) and [Reasoning](${SITE}/docs/reasoning)
- [Interrupted streams](${SITE}/docs/interrupted-streams): What a cut-off stream costs.

## Pages

- [Models and prices](${SITE}/llm-api-pricing): Live catalog with per-token prices.
- [UPI LLM API](${SITE}/upi-llm-api): Pay for GPT, Claude and DeepSeek in rupees.
- [BYOK LLM gateway](${SITE}/byok-llm-gateway): $0 gateway for your own keys.
- [No-logging architecture](${SITE}/privacy/no-logging)
- [OpenRouter alternative](${SITE}/openrouter-alternative) and [LiteLLM alternative](${SITE}/litellm-alternative)

## Optional

- [Full text for LLMs](${SITE}/llms-full.txt): Every guide and the live model list in one file.
`;
}

/** Long form for /llms-full.txt: the facts, every guide in full, and live prices. */
export function llmsFullTxt(providers: Provider[]): string {
  const guides = GUIDES.map((g) => {
    const steps = g.steps
      .map((s, i) => `${i + 1}. ${s.name}: ${plain(s.text)}${s.code ? `\n\n\`\`\`\n${s.code}\n\`\`\`` : ""}`)
      .join("\n\n");
    const sections = g.sections.map((s) => `### ${s.heading}\n\n${plain(s.answer)}`).join("\n\n");
    return `## ${g.title}\n\nURL: ${SITE}/guides/${g.slug}\nEndpoint: ${g.endpoint} at ${g.baseUrl}\n\n${plain(g.intro)}\n\n${steps}\n\n${sections}`;
  }).join("\n\n");

  const untested = UNTESTED_GUIDES.map(
    (g) => `### ${g.name} (untested)\n\n${g.steps.map((s, i) => `${i + 1}. ${plain(s)}`).join("\n")}\n\n${plain(g.note)}`
  ).join("\n\n");

  const models = providers.length
    ? providers.map((p) => `| ${p.tag} | ${p.name} | ${formatPrice(p.input_cost_per_1m)} | ${formatPrice(p.output_cost_per_1m)} |`).join("\n")
    : "| (live prices unavailable right now; see https://basktre.in/llm-api-pricing) | | | |";

  return `${llmsTxt()}
---

# Full reference

## Pricing in detail

Managed workspaces draw from a prepaid USD wallet. Each request is charged the model's listed per-token price with zero Basktre markup. Before a request runs, Basktre holds a worst-case amount and releases the unused part when the stream ends.

Top-ups are paid in INR through Cashfree, with UPI live. Example at ${TOPUP_EXAMPLE.rate} per USD:

- Credit bought: ${TOPUP_EXAMPLE.credit}
- Platform fee (${TOPUP.platformFeePct}%): ${TOPUP_EXAMPLE.fee}
- GST (${TOPUP.gstPct}% of ${TOPUP_EXAMPLE.taxable}): ${TOPUP_EXAMPLE.gst}
- Total paid: ${TOPUP_EXAMPLE.total}
- USD credited at ${TOPUP_EXAMPLE.effectiveRate} per USD (rate plus ${TOPUP.fxSpreadPct}% spread): about ${TOPUP_EXAMPLE.usdCredited}

Top-ups range from ₹${TOPUP.minInr} to ₹1,00,000. Model prices are in USD; there is no per-token rupee price. GST invoices are available on request and issued manually.

BYOK workspaces use your own OpenAI, Anthropic or DeepSeek keys. Basktre charges $0 for them: no wallet hold, no per-token fee and no monthly call cap. Limits are ${BYOK_LIMITS.requestsPerMinute} requests per minute and ${BYOK_LIMITS.concurrentStreams} concurrent streams per workspace. \`model: "auto"\` is not available in BYOK workspaces.

## What Basktre stores

Not stored: prompt bodies, response bodies, tool arguments or results. Stored per request: request id, workspace and key id, model requested and served, input/output/cached token counts, cost, status, latency and timestamp. Provider keys in BYOK workspaces are encrypted with AES-256. The model provider's own data terms apply to each request.

## Live models (USD per 1M tokens)

| Tag | Name | Input | Output |
| --- | --- | --- | --- |
${models}

# Coding agent guides

${guides}

## Untested setup guides

These editor extensions have not been tested through Basktre yet.

${untested}
`;
}
