export function GET() {
  const content = `# Basktre

> Unified streaming LLM router and API gateway for OpenAI, Anthropic, and DeepSeek models. One workspace API key, no prompt or response body logging, cost-aware \`auto\` routing, ordered workspace fallbacks, BYOK support, and prepaid USD wallet billing.

Base URL: \`https://api.basktre.in\`

## Key Rules

- **Streaming-only inference**: \`POST /v1/chat/completions\`, \`POST /v1/responses\`, and \`POST /v1/messages\` require \`"stream": true\` (omitting it or passing \`false\` returns HTTP \`400\`). \`POST /api/v1/models/stream\` always streams SSE.
- **\`anthropic-version\` required**: \`POST /v1/messages\` and \`POST /v1/messages/count_tokens\` require header \`anthropic-version\` (\`2023-06-01\` or \`2026-10-21\`). \`2026-10-21\` rejects \`temperature\` and \`top_p\`.
- **Stateless Responses API**: \`POST /v1/responses\` rejects \`previous_response_id\`, \`store: true\`, and \`item_reference\` with HTTP \`400\`. Send full conversation items in \`input\`.
- **Authentication**:
  - OpenAI / Responses (\`/v1/chat/completions\`, \`/v1/responses\`, \`/v1/models\`, \`/v1/models/:id\`): \`Authorization: Bearer <BASKTRE_KEY>\`
  - Anthropic (\`/v1/messages\`, \`/v1/messages/count_tokens\`): \`x-api-key: <BASKTRE_KEY>\` or \`Authorization: Bearer <BASKTRE_KEY>\` + \`anthropic-version\`
  - Native (\`/api/v1/models/*\`): \`api-key: <BASKTRE_KEY>\`
- **Stop sequences**: ignored on OpenAI reasoning models (GPT-5, GPT-6, o-series); they work on other models, except that DeepSeek rejects them on \`/v1/messages\` (400).
- **Long thinking**: keepalives are sent; a failure after the stream has opened arrives as an error event inside an HTTP \`200\` stream.
- **Limits**:
  - Request body limit: \`16 MiB\` (\`16,777,216\` bytes, HTTP \`413\`)
  - Timeouts: \`120s\` first visible event (\`60s\` for non-final fallback attempts; longer while a model sends hidden reasoning), \`60s\` idle timeout (\`15s\` keepalive), \`900s\` total request deadline
  - Per-IP limit, \`300\` req/min default workspace limit (\`429\`), \`50\` concurrent streams/workspace (\`429\`), optional workspace \`monthly_token_limit\` (\`429\`), service capacity (\`503\`)

## Documentation

- [Quickstart](https://basktre.in/docs/quickstart): Create a workspace key and call Chat Completions, Responses, Messages, or Native SSE.
- [Coding Agents Setup](https://basktre.in/docs/coding-agents): Configuration for Claude Code, Codex CLI, OpenCode, Roo Code, Aider, and Cline.
- [API Reference](https://basktre.in/docs): Full endpoint parameters, headers, examples, and native vs \`/v1\` error tables.
- [Rate Limits & Capacity](https://basktre.in/docs/rate-limits): Per-IP, per-minute, concurrent stream, and monthly token limits.
- [Billing, Platform Fee & GST](https://basktre.in/docs/billing): INR Cashfree top-ups (4% platform fee + 18% GST + 2% FX spread), pre-run wallet holds, and cache/search tariffs.
- [Interrupted Streams](https://basktre.in/docs/interrupted-streams): Disconnects or 900s timeouts after visible output bill input plus generated output; before visible output (hidden reasoning does not count), on provider failures, and on streams cut by planned Basktre restarts they are free ($0).
- [Fallback & Retries](https://basktre.in/docs/fallback): Up to 3 ordered fallbacks per model before the first output chunk, credential failover, and \`X-Basktre-Served-Model\` headers.
- [BYOK](https://basktre.in/docs/byok): Encrypted provider keys, priority order retries, zero Basktre charges, and managed-only \`auto\` exclusion.
- [Prompt Caching](https://basktre.in/docs/caching): Anthropic \`cache_control\` hints on blocks and tools, stripped on OpenAI/DeepSeek, normalized usage reporting.
- [Reasoning & Thinking](https://basktre.in/docs/reasoning): Normalized \`reasoning_effort\`, thinking budgets, \`summary\`, and cross-provider safe replay.
- [Models & Pricing](https://basktre.in/llm-api-pricing): Live model catalog and token rates.
- [Changelog](https://basktre.in/changelog): API and platform release notes.
`;

  return new Response(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600"
    }
  });
}
