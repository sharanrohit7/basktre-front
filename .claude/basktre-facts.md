# Basktre ground-truth facts

Single source of truth for every public page, `llms.txt`, schema and docs copy.
If copy disagrees with this file, the copy is wrong. Code mirror: `lib/facts.ts`.
Last confirmed by the founder: 2026-12-21.

## Endpoints (streaming-only)
- OpenAI-compatible: `https://api.basktre.in/v1` (`/chat/completions`, `/responses`, `/models`). Requires `"stream": true`; otherwise HTTP 400.
- Anthropic-compatible: `https://api.basktre.in` (`/v1/messages`, `/v1/messages/count_tokens`). Streams Anthropic SSE.
- Native: `POST https://api.basktre.in/api/v1/models/stream` (always SSE).
- There is no non-streaming inference.

## Live providers
- OpenAI, Anthropic, DeepSeek. Nothing else is live.

## Capabilities
- Text input, text and tool-call output. Tool calling, tool choice, parallel tool calls where the model supports them.
- Fallback chains: up to 3 fallback models per model, before the first output.
- Key failover (BYOK): up to 3 keys per provider, tried in priority order.
- `model: "auto"`: managed workspaces only (not BYOK).
- Prompt caching (Anthropic `cache_control`), reasoning controls, web search, structured output (`response_format`).
- Zero prompt/response body logging. Stored: request id, key/workspace id, model requested and served, token counts, cost, status, latency, timestamp.
- Not supported: image or vision input, audio, voice, video, image generation.

## Coding agents
- Tested end-to-end in Dec 2026: Claude Code, Codex CLI, OpenCode, Aider, Cline CLI, DeepSeek Harness.
  - Re-tested 2026-12-21 (Claude Code 2.1, Codex CLI 0.164, OpenCode 2.6, DeepSeek Harness 0.2):
    - Claude Code needs `ANTHROPIC_MODEL` (its default model is not in the catalog) and a lower `CLAUDE_CODE_MAX_OUTPUT_TOKENS` (the wallet hold covers the full 32k output limit).
    - Codex: profiles are `~/.codex/<name>.config.toml` files since 0.134. ChatGPT-signed-in users need `[features] apps = false`, or requests exceed the 128-tool limit. `web_search = "live"` breaks `deepseek-v4-pro`.
    - DeepSeek Harness works through Custom model API (OpenAI Chat Completions at `/v1`, or Anthropic Messages without `/v1`). Its built-in DeepSeek card does not work with Basktre.
- NOT tested: Claude desktop app (gateway mode), Codex desktop app.
- Copy rule: the only "tested" date is each guide's `tested` field (shown as its status). Site-wide copy says "setup guides" with no date or version, so it never needs updating. Bump a guide's `tested` only after re-running it; re-run when the router changes or a user reports a broken setting.
- Setup guides only, NOT tested: Cline editor extension, Roo Code editor extension.

## Pricing and wallet
- USD wallet. Model calls billed at listed per-token prices with zero token markup.
- $1 free credit for eligible new users. No card needed.
- Top-ups are paid in INR through Cashfree; UPI is live.
- INR top-up charges: 4% platform fee on the credit, 18% GST on (credit + fee), and a 2% FX spread on the USD conversion.
- Worked example (₹85.00/USD): ₹1,000 credit + ₹40 fee + ₹187.20 GST = ₹1,227.20 paid; $11.534025 credited.
- GST invoices are available on request and issued manually.

## BYOK
- $0 from Basktre. No wallet hold, no per-token charge, no monthly call cap.
- Limits: 300 requests/min per workspace, 50 concurrent streams per workspace.
  These apply to every workspace, managed and BYOK alike (router: `server.limits.default_workspace_rate_per_min`,
  stored per workspace as `workspaces.rate_limit_per_min`; `server.limits.workspace_max_streams`, enforced per instance).
- Provider keys are encrypted at rest (AES-256).

## Never claim
- "drop-in" or "drop-in replacement"; non-streaming support; "unlimited requests"; uptime or SLA.
- Image, vision, voice, audio or video support; Gemini; Llama.
- Per-token rupee pricing; "no fees"; "the only fee is 4%".
- "automatic" or "instant" GST invoices.
