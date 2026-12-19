"use client";

import { useState } from "react";
import Link from "next/link";
import { DOC_NAV_ITEMS } from "./docsNav";

type Header = { name: string; required: boolean; description: string };
type Param = { name: string; type: string; required: boolean; description: string };

type Endpoint = {
  id: string;
  category: string;
  name: string;
  method: string;
  path: string;
  description: string;
  deprecated?: boolean;
  headers: Header[];
  query?: Param[];
  params: Param[];
  code: string;
  response: unknown;
};

const ENDPOINTS: Endpoint[] = [
  {
    id: "get-providers",
    category: "Models",
    name: "List Providers",
    method: "GET",
    path: "/api/v1/providers",
    description: "Retrieve every active model available through Basktre, with its unique tag, price per 1 million tokens, tool-calling support and declared capabilities. This endpoint is public and does not require an API key. Prices are null for a model without published pricing; capabilities lists only the flags set for that model (supports_thinking, supports_parallel_tools, supports_forced_tool_choice, supports_streaming, supports_vision, supports_web_search, max_parallel_tool_calls, max_context_tokens, default_output_tokens, reasoning_efforts).",
    headers: [],
    params: [],
    code: `curl --location 'https://api.basktre.in/api/v1/providers'`,
    response: {
      "data": [
        {
          "is_tools_supported": true,
          "name": "DeepSeek-V4-Flash",
          "tag": "deepseek-v4-flash",
          "input_cost_per_1m": 0.14,
          "output_cost_per_1m": 0.28,
          "capabilities": {}
        },
        {
          "is_tools_supported": true,
          "name": "gpt-4o",
          "tag": "gpt-4o",
          "input_cost_per_1m": 2.5,
          "output_cost_per_1m": 10,
          "capabilities": {}
        }
      ],
      "request_id": "e72f7c4b1af94ee1afc1a804dd40bb26",
      "success": true
    }
  },
  {
    id: "model-stream",
    category: "Models",
    name: "Model Stream",
    method: "POST",
    path: "/api/v1/models/stream",
    description: "Send a conversation to any supported model and receive the reply as Server-Sent Events (SSE). This is Basktre's inference endpoint: use a specific model tag, or 'auto' to let Basktre route your request to a cost-effective model. See Streaming for the event format and Routing & Fallbacks for 'auto', sessions and fallback rules.",
    headers: [
      { name: "api-key", required: true, description: "Your Basktre API key." },
      { name: "Content-Type", required: true, description: "application/json" },
      { name: "x-session-id", required: false, description: "Conversation ID (max 256 characters) that keeps the model chosen by 'auto' stable across turns. Used when the body has no session_id." }
    ],
    params: [
      { name: "model", type: "string", required: true, description: "The unique tag of the model to use (e.g., 'deepseek-v4-flash') or 'auto' for intelligent routing." },
      { name: "messages", type: "array", required: true, description: "The conversation history, with at least one message. Each message has a 'role' (one of: 'system', 'developer', 'user', 'assistant', 'tool') and 'content': a string, or an array of parts such as {\"type\":\"text\",\"text\":\"...\"} and {\"type\":\"image_url\",\"image_url\":{\"url\":\"...\"}}. Image URLs must be http(s) or base64 data URLs (JPEG, PNG, GIF or WebP). Assistant messages may carry 'tool_calls' and 'reasoning_details'; tool messages need 'tool_call_id'." },
      { name: "max_tokens", type: "number", required: false, description: "The maximum number of tokens to generate." },
      { name: "temperature", type: "number", required: false, description: "Sampling temperature. Higher values make the output more random. The maximum depends on the model (parameters.temperature_max in the Model Catalog)." },
      { name: "top_p", type: "number", required: false, description: "Nucleus sampling: the model considers only the tokens within the top_p probability mass." },
      { name: "stop", type: "array", required: false, description: "Sequences where the model stops generating. Ignored on OpenAI reasoning models (GPT-5, GPT-6, o-series), which report parameters.stop: false in the Model Catalog; works on other models." },
      { name: "tools", type: "array", required: false, description: "Function tools the model may call, in OpenAI Chat format: {\"type\":\"function\",\"function\":{\"name\",\"description\",\"parameters\"}}. Responses-style and Anthropic-style definitions are also accepted. Names must be unique and match ^[a-zA-Z0-9_-]{1,128}$ (some models allow fewer characters: tools.max_name_length in the Model Catalog); 'parameters' must be a JSON Schema object. Web search tools (web_search, web_search_preview, web_search_2*, deepseek_web_search) are accepted too." },
      { name: "tool_choice", type: "string | object", required: false, description: "'auto', 'none', 'required' (needs tools), or {\"type\":\"function\",\"function\":{\"name\":\"...\"}} naming a declared tool." },
      { name: "parallel_tool_calls", type: "boolean", required: false, description: "Whether the model may call several tools in one turn. Per-model behaviour is listed under tools.parallel in the Model Catalog." },
      { name: "reasoning_effort", type: "string", required: false, description: "One of 'none', 'minimal', 'low', 'medium', 'high', 'xhigh', 'max'. Rounded to the nearest level the model accepts (reasoning.effort.map in the Model Catalog)." },
      { name: "reasoning", type: "object", required: false, description: "{\"effort\", \"max_tokens\", \"enabled\", \"exclude\"}. Set effort or max_tokens (a thinking budget), not both. enabled: false turns reasoning off and cannot be combined with either. exclude: true lets the model reason but leaves the reasoning out of the stream. Takes precedence over reasoning_effort." },
      { name: "response_format", type: "object", required: false, description: "{\"type\":\"text\"}, {\"type\":\"json_object\"} or {\"type\":\"json_schema\",\"json_schema\":{\"name\":\"...\", ...}}. Supported modes per model: response_format.modes in the Model Catalog." },
      { name: "web_search_options", type: "object", required: false, description: "Turns on built-in web search for models that support it, with optional search_context_size ('low', 'medium' or 'high') and user_location. Sources arrive as citations in the stream." },
      { name: "session_id", type: "string", required: false, description: "Conversation ID (max 256 characters) that keeps the model chosen by 'auto' stable across turns." },
      { name: "prompt_cache_key", type: "string", required: false, description: "Also identifies the conversation for 'auto' when session_id and x-session-id are absent." },
      { name: "metadata", type: "object", required: false, description: "String key-value pairs attached to the request." },
      { name: "fallback", type: "object", required: false, description: "{\"enabled\": false} skips your workspace's fallback rule for this request. Omit it to keep the rule." }
    ],
    code: `curl --location --no-buffer 'https://api.basktre.in/api/v1/models/stream' \\
--header 'api-key: <YOUR_API_KEY>' \\
--header 'Content-Type: application/json' \\
--data '{
  "model": "deepseek-v4-flash",
  "messages": [
    { "role": "system", "content": "You are a helpful AI assistant." },
    { "role": "user", "content": "Explain what an API gateway is in simple terms." }
  ],
  "max_tokens": 300
}'`,
    response: `event: chunk
data: {"request_id":"36a70b2591f3670581b9d9ad4cce85fd","model":"deepseek-v4-flash","delta":"An","done":false,"served_model":"deepseek-v4-flash"}

event: chunk
data: {"delta":" API gateway","done":false}

...

event: chunk
data: {"delta":"","finish_reason":"stop","usage":{"prompt_tokens":24,"completion_tokens":212,"total_tokens":236},"done":true}

event: done
data: [DONE]`
  },
  {
    id: "model-catalog",
    category: "Models",
    name: "Model Catalog",
    method: "GET",
    path: "/api/v1/models/catalog",
    description: "List every active model with the capabilities Basktre will actually honour for your workspace: context limits, image input, tools, reasoning, web search, response formats, prompt caching, parameters and pricing. Check a model here before relying on a feature. A model with available: false carries an unavailable_reason ('no_byok_credential', 'missing_pricing', 'provider_unsupported' or 'no_provider'). Prices are in USD per 1 million tokens; billed is false for BYOK workspaces, where prices are for reference only.",
    headers: [
      { name: "api-key", required: true, description: "Your Basktre API key." }
    ],
    query: [
      { name: "model", type: "string", required: false, description: "Return a single model by tag. An unlisted tag returns 404 NOT_FOUND." }
    ],
    params: [],
    code: `curl --location 'https://api.basktre.in/api/v1/models/catalog?model=deepseek-v4-pro' \\
--header 'api-key: <YOUR_API_KEY>'`,
    response: {
      "data": {
        "object": "catalog",
        "schema_version": 1,
        "workspace": { "inference_mode": "managed", "auto_model": true },
        "models": [
          {
            "tag": "deepseek-v4-pro",
            "name": "DeepSeek V4 Pro",
            "provider": "deepseek",
            "type": "chat",
            "available": true,
            "unavailable_reason": "",
            "verified": true,
            "limits": { "max_context_tokens": 128000, "max_context_enforced": false, "default_output_tokens": null, "min_output_tokens": 0 },
            "input": { "text": true, "images": { "supported": false, "verified": true, "on_unsupported": "rejected" } },
            "tools": {
              "supported": true,
              "max_name_length": 64,
              "parallel": { "supported": true, "disable": "router_enforced" },
              "forced_choice": { "supported": true, "effect": "thinking_disabled" }
            },
            "reasoning": {
              "supported": true,
              "default_on": true,
              "can_disable": true,
              "effort": {
                "accepted": ["none", "low", "high", "max"],
                "map": { "none": "none", "minimal": "low", "low": "low", "medium": "high", "high": "high", "xhigh": "high", "max": "max" },
                "verified": true
              },
              "budget_tokens": "ignored",
              "returned": "full_text",
              "replay": true,
              "on_unsupported": "ignored"
            },
            "web_search": { "supported": false, "verified": true, "on_unsupported": "rejected", "options": [] },
            "response_format": { "modes": ["text", "json_object"], "on_unsupported": "ignored" },
            "prompt_caching": { "mode": "automatic", "cache_control": "ignored", "usage_reported": false },
            "parameters": { "stop": true, "temperature_max": 2, "top_p": true, "streaming": true },
            "pricing": {
              "currency": "USD",
              "billed": true,
              "input_per_1m": 0.5,
              "output_per_1m": 0.5,
              "cached_input_per_1m": null,
              "cache_write_per_1m": null,
              "cache_write_1h_per_1m": null,
              "web_search_per_1k": null
            },
            "notes": []
          }
        ]
      },
      "request_id": "8f0c2b6d1e3a4f5b9c7d6e5f4a3b2c1d",
      "success": true
    }
  },
  {
    id: "list-models",
    category: "Models",
    name: "List Provider Models",
    method: "GET",
    path: "/api/v1/models",
    description: "List the active models of one provider, with context limit, type, tool support and declared capabilities. Also available at /api/v1/models/list. For the full per-model feature matrix, use the Model Catalog.",
    headers: [
      { name: "api-key", required: true, description: "Your Basktre API key." }
    ],
    query: [
      { name: "model", type: "string", required: true, description: "The provider tag (e.g., 'deepseek'). Despite its name, this parameter takes a provider, not a model. A missing value returns 400; an unsupported provider returns 503." }
    ],
    params: [],
    code: `curl --location 'https://api.basktre.in/api/v1/models?model=deepseek' \\
--header 'api-key: <YOUR_API_KEY>'`,
    response: {
      "data": {
        "provider": "deepseek",
        "models": [
          {
            "is_tools_supported": true,
            "id": "deepseek-v4-flash",
            "name": "DeepSeek-V4-Flash",
            "context_limit": 128000,
            "type": "chat",
            "capabilities": {}
          }
        ]
      },
      "request_id": "b41d3c2e9f8a47d6a5c4b3e2d1f0a9b8",
      "success": true
    }
  },
  {
    id: "estimate-tokens",
    category: "Models",
    name: "Estimate Tokens",
    method: "POST",
    path: "/api/v1/models/tokens/estimate",
    description: "Estimate the token count of a request before you send it. When the model is unknown, a generic estimate is returned in the same shape. When max_tokens is set, it is used as the output estimate and output_tokens_known is true; otherwise estimated_output_tokens is 0. Requests with images also return images, image_tokens (included in input_tokens), uncounted_images (not included) and image_tokens_known.",
    headers: [
      { name: "api-key", required: true, description: "Your Basktre API key." },
      { name: "Content-Type", required: true, description: "application/json" }
    ],
    params: [
      { name: "model", type: "string", required: false, description: "The model tag to estimate for." },
      { name: "messages", type: "array", required: false, description: "Messages in the same format as Model Stream." },
      { name: "max_tokens", type: "number", required: false, description: "The planned output budget." },
      { name: "tools", type: "array", required: false, description: "Tool definitions to include in the input count." }
    ],
    code: `curl --location 'https://api.basktre.in/api/v1/models/tokens/estimate' \\
--header 'api-key: <YOUR_API_KEY>' \\
--header 'Content-Type: application/json' \\
--data '{
  "model": "deepseek-v4-flash",
  "messages": [
    { "role": "system", "content": "You are a helpful AI assistant." },
    { "role": "user", "content": "How do I plan a road trip?" }
  ],
  "max_tokens": 300
}'`,
    response: {
      "data": {
        "input_tokens": 28,
        "estimated_output_tokens": 300,
        "total_tokens": 328,
        "output_tokens_known": true,
        "model": "deepseek-v4-flash"
      },
      "request_id": "c5e4d3b2a1f04e9d8c7b6a5f4e3d2c1b",
      "success": true
    }
  },
  {
    id: "model-call",
    category: "Models",
    name: "Model Call",
    method: "POST",
    path: "/api/v1/models/call",
    deprecated: true,
    description: "Deprecated. Basktre is streaming-only, so this non-streaming endpoint no longer runs models: after authentication it always returns 410 Gone. Use Model Stream instead.",
    headers: [
      { name: "api-key", required: true, description: "Your Basktre API key." }
    ],
    params: [],
    code: `curl --location 'https://api.basktre.in/api/v1/models/call' \\
--header 'api-key: <YOUR_API_KEY>' \\
--header 'Content-Type: application/json' \\
--data '{ "model": "deepseek-v4-flash", "messages": [{ "role": "user", "content": "Hello" }] }'`,
    response: {
      "error": {
        "code": "GONE",
        "message": "This route is no longer supported"
      },
      "request_id": "36a70b2591f3670581b9d9ad4cce85fd",
      "success": false
    }
  },
  {
    id: "openai-chat-completions",
    category: "Compatibility",
    name: "OpenAI Chat Completions",
    method: "POST",
    path: "/v1/chat/completions",
    description: "OpenAI-compatible Chat Completions endpoint for drop-in use with OpenAI SDKs (set base_url to https://api.basktre.in/v1). Streaming-only: always responds with Server-Sent Events (SSE), and requests without \"stream\": true return HTTP 400.",
    headers: [
      { name: "Authorization", required: true, description: "Bearer <YOUR_API_KEY> (your Basktre workspace API key)." },
      { name: "Content-Type", required: true, description: "application/json" },
      { name: "x-session-id", required: false, description: "Conversation ID (max 256 characters) that keeps the model chosen by 'auto' stable across turns." }
    ],
    params: [
      { name: "model", type: "string", required: true, description: "Model tag (e.g., 'gpt-4o', 'deepseek-v4-flash') or 'auto'." },
      { name: "messages", type: "array", required: true, description: "OpenAI chat messages array (system, developer, user, assistant, tool)." },
      { name: "max_tokens", type: "number", required: false, description: "Maximum tokens to generate (or use max_completion_tokens; do not send both)." },
      { name: "max_completion_tokens", type: "number", required: false, description: "OpenAI alias for max_tokens." },
      { name: "temperature", type: "number", required: false, description: "Sampling temperature. Models that do not accept it (Claude Opus 4.7 and later, OpenAI reasoning models) return 400 for any value except 1." },
      { name: "top_p", type: "number", required: false, description: "Nucleus sampling threshold. Same rule as temperature; Claude models accept only one of the two." },
      { name: "stop", type: "string | array", required: false, description: "Stop sequence or array of up to 4. Ignored on OpenAI reasoning models (GPT-5, GPT-6, o-series); works on other models." },
      { name: "tools", type: "array", required: false, description: "OpenAI tool definitions and supported built-in web search tools." },
      { name: "tool_choice", type: "string | object", required: false, description: "'auto', 'none', 'required', or a named function tool object." },
      { name: "parallel_tool_calls", type: "boolean", required: false, description: "Allow multiple tool calls in a single turn." },
      { name: "reasoning_effort", type: "string", required: false, description: "Reasoning effort level ('none' through 'max')." },
      { name: "reasoning", type: "object", required: false, description: "{\"effort\", \"max_tokens\", \"enabled\", \"exclude\"}." },
      { name: "response_format", type: "object", required: false, description: "{\"type\": \"text\" | \"json_object\" | \"json_schema\"}." },
      { name: "stream_options", type: "object", required: false, description: "Set {\"include_usage\": true} to include token usage on the final chunk." },
      { name: "session_id", type: "string", required: false, description: "Conversation ID for sticky 'auto' routing (falls back to x-session-id header and prompt_cache_key)." },
      { name: "stream", type: "boolean", required: true, description: "Must be true. Only streaming (SSE) is supported; omitting stream or setting false returns 400." }
    ],
    code: `curl --location --no-buffer 'https://api.basktre.in/v1/chat/completions' \\
--header 'Authorization: Bearer <YOUR_API_KEY>' \\
--header 'Content-Type: application/json' \\
--header 'x-session-id: conv-123' \\
--data '{
  "model": "gpt-4o",
  "messages": [
    { "role": "user", "content": "Explain SSE streaming in one sentence." }
  ],
  "stream": true,
  "stream_options": { "include_usage": true }
}'`,
    response: `data: {"id":"chatcmpl-9d4e...","object":"chat.completion.chunk","created":1735689600,"model":"gpt-4o","choices":[{"index":0,"delta":{"role":"assistant","content":""},"finish_reason":null,"logprobs":null}]}

data: {"id":"chatcmpl-9d4e...","object":"chat.completion.chunk","created":1735689600,"model":"gpt-4o","choices":[{"index":0,"delta":{"content":"Server-Sent Events push incremental updates over a single HTTP connection."},"finish_reason":null,"logprobs":null}]}

data: {"id":"chatcmpl-9d4e...","object":"chat.completion.chunk","created":1735689600,"model":"gpt-4o","choices":[{"index":0,"delta":{},"finish_reason":"stop","logprobs":null}],"usage":{"prompt_tokens":14,"completion_tokens":13,"total_tokens":27}}

data: [DONE]`
  },
  {
    id: "openai-list-models",
    category: "Compatibility",
    name: "OpenAI List Models",
    method: "GET",
    path: "/v1/models",
    description: "OpenAI-compatible model listing endpoint returning active models in standard OpenAI list format for OpenAI SDKs and clients.",
    headers: [
      { name: "Authorization", required: true, description: "Bearer <YOUR_API_KEY> (your Basktre workspace API key)." }
    ],
    params: [],
    code: `curl --location 'https://api.basktre.in/v1/models' \\
--header 'Authorization: Bearer <YOUR_API_KEY>'`,
    response: {
      "object": "list",
      "data": [
        {
          "id": "gpt-4o",
          "object": "model",
          "created": 1735689600,
          "owned_by": "openai"
        },
      {
        "id": "deepseek-v4-flash",
        "object": "model",
        "created": 1735689600,
        "owned_by": "deepseek"
      }
    ]
    }
  },
  {
    id: "openai-get-model",
    category: "Compatibility",
    name: "OpenAI Get Model",
    method: "GET",
    path: "/v1/models/:id",
    description: "Fetch a single active model from the Basktre catalog in OpenAI model object format. Returns 404 when the model tag is inactive or unknown.",
    headers: [
      { name: "Authorization", required: true, description: "Bearer <YOUR_API_KEY> (your Basktre workspace API key)." }
    ],
    params: [],
    code: `curl --location 'https://api.basktre.in/v1/models/claude-sonnet-4-6' \\
--header 'Authorization: Bearer <YOUR_API_KEY>'`,
    response: {
      "id": "claude-sonnet-4-6",
      "object": "model",
      "created": 1735689600,
      "owned_by": "anthropic"
    }
  },
  {
    id: "openai-responses",
    category: "Compatibility",
    name: "OpenAI Responses",
    method: "POST",
    path: "/v1/responses",
    description: "OpenAI Responses API endpoint (used by Codex CLI and newer OpenAI SDKs). Streaming-only: stream: true is required. Server-side conversation state (previous_response_id, store: true, item_reference) is not supported and returns HTTP 400.",
    headers: [
      { name: "Authorization", required: true, description: "Bearer <YOUR_API_KEY> (your Basktre workspace API key)." },
      { name: "Content-Type", required: true, description: "application/json" },
      { name: "x-session-id", required: false, description: "Conversation ID (max 256 characters) for sticky 'auto' routing." }
    ],
    params: [
      { name: "model", type: "string", required: true, description: "Model tag (e.g., 'gpt-5.2', 'claude-sonnet-4-6') or 'auto'." },
      { name: "input", type: "string | array", required: true, description: "Text prompt or list of Responses items (message, reasoning, function_call, custom_tool_call, and their outputs; web_search_call items are accepted and ignored). Other item types are rejected with 400." },
      { name: "instructions", type: "string", required: false, description: "Optional system instructions string prepended before input items." },
      { name: "max_output_tokens", type: "number", required: false, description: "Maximum output tokens to generate (must be positive)." },
      { name: "tools", type: "array", required: false, description: "Function tools (strict defaults to false when omitted or null), custom tools (a grammar is passed on as text, not enforced), and web_search (external_web_access: false works on OpenAI models only)." },
      { name: "tool_choice", type: "string | object", required: false, description: "'auto', 'none', 'required', or {\"type\": \"function\" | \"custom\", \"name\": \"...\"}." },
      { name: "parallel_tool_calls", type: "boolean", required: false, description: "Allow multiple tool calls per turn where supported." },
      { name: "reasoning", type: "object", required: false, description: "{\"effort\": \"none\" | \"minimal\" | \"low\" | \"medium\" | \"high\" | \"xhigh\" | \"max\", \"summary\": \"auto\" | \"concise\" | \"detailed\" | \"none\"}." },
      { name: "text", type: "object", required: false, description: "{\"format\": {\"type\": \"text\" | \"json_object\" | \"json_schema\", ...}}. Note: Anthropic and DeepSeek reject json_schema with 400." },
      { name: "store", type: "boolean", required: false, description: "Only false or omitted is accepted. store: true is rejected with 400." },
      { name: "session_id", type: "string", required: false, description: "Conversation ID for sticky 'auto' routing." },
      { name: "stream", type: "boolean", required: true, description: "Must be true. Omitting stream or setting false returns HTTP 400." }
    ],
    code: `curl --location --no-buffer 'https://api.basktre.in/v1/responses' \\
--header 'Authorization: Bearer <YOUR_API_KEY>' \\
--header 'Content-Type: application/json' \\
--data '{
  "model": "gpt-5.2",
  "instructions": "Be concise.",
  "input": "Explain SSE streaming in one sentence.",
  "stream": true
}'`,
    response: `event: response.created
data: {"type":"response.created","response":{"id":"resp_...","object":"response","created_at":1735689600,"status":"in_progress","model":"gpt-5.2","output":[],"usage":null}}

event: response.output_text.delta
data: {"type":"response.output_text.delta","item_id":"msg_1","output_index":0,"content_index":0,"delta":"Server-Sent Events push incremental updates over a single HTTP connection."}

event: response.completed
data: {"type":"response.completed","response":{"id":"resp_...","object":"response","status":"completed","model":"gpt-5.2","output":[{"id":"msg_1","type":"message","status":"completed","role":"assistant","content":[{"type":"output_text","text":"Server-Sent Events push incremental updates over a single HTTP connection."}]}],"usage":{"input_tokens":14,"output_tokens":13,"total_tokens":27}}}`
  },
  {
    id: "anthropic-messages",
    category: "Compatibility",
    name: "Anthropic Messages",
    method: "POST",
    path: "/v1/messages",
    description: "Anthropic-compatible Messages endpoint for drop-in use with Anthropic SDKs (set base_url to https://api.basktre.in). Accepts x-api-key or Authorization: Bearer <api-key>, requires anthropic-version, and streams responses as Anthropic SSE events.",
    headers: [
      { name: "x-api-key", required: false, description: "Your Basktre API key. Provide either x-api-key or Authorization: Bearer <YOUR_API_KEY> (if both are sent, they must match)." },
      { name: "Authorization", required: false, description: "Bearer <YOUR_API_KEY>. Accepted when x-api-key is omitted." },
      { name: "anthropic-version", required: true, description: "Required Anthropic API version header: 2023-06-01 or 2026-10-21 (missing or other values return 400; 2026-10-21 rejects temperature and top_p)." },
      { name: "x-session-id", required: false, description: "Conversation ID (max 256 characters) that keeps the model chosen by 'auto' stable across turns." },
      { name: "Content-Type", required: true, description: "application/json" }
    ],
    params: [
      { name: "model", type: "string", required: true, description: "Model tag (e.g., 'claude-sonnet-4-6', 'deepseek-v4-flash') or 'auto'." },
      { name: "max_tokens", type: "number", required: true, description: "Maximum number of output tokens to generate (must be positive)." },
      { name: "messages", type: "array", required: true, description: "Anthropic conversation messages (user/assistant content strings or blocks including text, image, tool_use, tool_result)." },
      { name: "system", type: "string | array", required: false, description: "Optional system prompt string or array of text blocks." },
      { name: "temperature", type: "number", required: false, description: "Sampling temperature. Models that do not accept it (Claude Opus 4.7 and later, OpenAI reasoning models) return 400 for any value except 1." },
      { name: "top_p", type: "number", required: false, description: "Nucleus sampling threshold. Same rule as temperature; Claude models accept only one of the two." },
      { name: "stop_sequences", type: "array", required: false, description: "Custom stop sequences. Ignored on OpenAI reasoning models (GPT-5, GPT-6, o-series), where the response ends with end_turn instead of stop_sequence. DeepSeek models return 400 for this parameter; works on other models." },
      { name: "tools", type: "array", required: false, description: "Anthropic tool definitions." },
      { name: "tool_choice", type: "object", required: false, description: "{\"type\": \"auto\" | \"any\" | \"tool\" | \"none\", \"name\"?: \"...\"}." },
      { name: "thinking", type: "object", required: false, description: "Extended thinking configuration ({\"type\": \"enabled\" | \"adaptive\" | \"disabled\", \"budget_tokens\"?: number})." },
      { name: "output_config", type: "object", required: false, description: "{\"effort\": \"low\" | \"medium\" | \"high\" | \"xhigh\" | \"max\"}." },
      { name: "session_id", type: "string", required: false, description: "Conversation ID for sticky 'auto' routing (falls back to x-session-id header)." },
      { name: "stream", type: "boolean", required: true, description: "Must be true. Only streaming (SSE) is supported; omitting stream or setting false returns 400." }
    ],
    code: `curl --location --no-buffer 'https://api.basktre.in/v1/messages' \\
--header 'x-api-key: <YOUR_API_KEY>' \\
--header 'anthropic-version: 2023-06-01' \\
--header 'x-session-id: conv-123' \\
--header 'Content-Type: application/json' \\
--data '{
  "model": "claude-sonnet-4-6",
  "max_tokens": 300,
  "stream": true,
  "messages": [
    { "role": "user", "content": "Explain SSE streaming in one sentence." }
  ]
}'`,
    response: `event: message_start
data: {"type":"message_start","message":{"id":"msg_9d4e...","type":"message","role":"assistant","model":"claude-sonnet-4-6","content":[],"stop_reason":null,"stop_sequence":null,"usage":{"input_tokens":14,"output_tokens":0}}}

event: content_block_start
data: {"type":"content_block_start","index":0,"content_block":{"type":"text","text":""}}

event: content_block_delta
data: {"type":"content_block_delta","index":0,"delta":{"type":"text_delta","text":"Server-Sent Events push incremental updates over a single HTTP connection."}}

event: content_block_stop
data: {"type":"content_block_stop","index":0}

event: message_delta
data: {"type":"message_delta","delta":{"stop_reason":"end_turn","stop_sequence":null},"usage":{"output_tokens":13}}

event: message_stop
data: {"type":"message_stop"}`
  },
  {
    id: "anthropic-count-tokens",
    category: "Compatibility",
    name: "Anthropic Count Tokens",
    method: "POST",
    path: "/v1/messages/count_tokens",
    description: "Pre-flight input token counting for Anthropic Messages payloads (messages, system, tools). It makes no provider call and costs nothing. Requires anthropic-version; max_tokens is not required.",
    headers: [
      { name: "x-api-key", required: false, description: "Your Basktre API key. Provide either x-api-key or Authorization: Bearer <YOUR_API_KEY>." },
      { name: "Authorization", required: false, description: "Bearer <YOUR_API_KEY>. Accepted when x-api-key is omitted." },
      { name: "anthropic-version", required: true, description: "Required Anthropic API version header: 2023-06-01 or 2026-10-21." },
      { name: "Content-Type", required: true, description: "application/json" }
    ],
    params: [
      { name: "model", type: "string", required: true, description: "Active catalog model tag used for provider-aware token estimation." },
      { name: "messages", type: "array", required: true, description: "Anthropic conversation messages array." },
      { name: "system", type: "string | array", required: false, description: "Optional system prompt string or text blocks." },
      { name: "tools", type: "array", required: false, description: "Optional tool definitions included in the token count." }
    ],
    code: `curl --location 'https://api.basktre.in/v1/messages/count_tokens' \\
--header 'x-api-key: <YOUR_API_KEY>' \\
--header 'anthropic-version: 2023-06-01' \\
--header 'Content-Type: application/json' \\
--data '{
  "model": "claude-sonnet-4-6",
  "system": "Be concise.",
  "messages": [
    { "role": "user", "content": "How many tokens is this prompt?" }
  ]
}'`,
    response: {
      "input_tokens": 22
    }
  }
];

const ERROR_CODES = [
  { status: "400", codes: "BAD_REQUEST, VALIDATION_ERROR, INVALID_JSON, MISSING_REQUIRED_FIELD, TOOLS_NOT_SUPPORTED (plus MODEL_PROVIDER_NOT_SUPPORTED on /v1/*)", meaning: "Malformed JSON, missing required field (such as stream: true or anthropic-version), unsupported capability (e.g. json_schema on Anthropic/DeepSeek), or unsupported model on /v1/*. On /v1/*, a prompt over the model context window is also a 400 (code context_length_exceeded)." },
  { status: "401", codes: "UNAUTHORIZED, INVALID_CREDENTIALS (native)", meaning: "Missing, invalid, or revoked Basktre workspace key, or (on native /api/v1/*) invalid credentials. On /v1/*, provider key failures map to 502 instead of 401." },
  { status: "402", codes: "INSUFFICIENT_FUNDS", meaning: "Managed workspace wallet balance is too low for the request hold. Returned as type \"insufficient_quota\" on /v1 OpenAI/Responses and \"billing_error\" on /v1/messages." },
  { status: "403", codes: "FORBIDDEN, CONTENT_FILTER", meaning: "API key or workspace is inactive, or the request was blocked by a content safety filter." },
  { status: "404", codes: "NOT_FOUND", meaning: "Unknown or inactive model tag (including GET /v1/models/:id)." },
  { status: "408", codes: "REQUEST_TIMEOUT, CONTEXT_TIMEOUT, EXTERNAL_API_TIMEOUT", meaning: "The request ended or was cancelled before the provider finished responding." },
  { status: "410", codes: "GONE", meaning: "Retired endpoint (POST /api/v1/models/call)." },
  { status: "413", codes: "REQUEST_TOO_LARGE", meaning: "Request body exceeds the 16 MiB (16,777,216 bytes) limit." },
  { status: "422", codes: "CONTEXT_LENGTH_EXCEEDED, UNPROCESSABLE_ENTITY", meaning: "Prompt exceeds the model context window (native routes), or a managed model lacks required pricing tariffs." },
  { status: "429", codes: "RATE_LIMIT_EXCEEDED", meaning: "Gateway IP limit, workspace RPM limit, workspace concurrent stream cap, workspace monthly token limit, or upstream rate limit. Includes Retry-After and returns protocol-shaped JSON." },
  { status: "502", codes: "PROVIDER_STREAM_ERROR, PROVIDER_AUTH_ERROR, PROVIDER_BILLING_ERROR, PROVIDER_MODEL_NOT_FOUND, EXTERNAL_API_ERROR (plus INVALID_CREDENTIALS on /v1/*)", meaning: "Upstream provider failure, provider stream termination, or sanitized provider credential/billing failure." },
  { status: "503", codes: "SERVICE_UNAVAILABLE, MODEL_PROVIDER_NOT_SUPPORTED (native)", meaning: "The service is at capacity (includes Retry-After), or unsupported model on native routes." },
  { status: "504", codes: "PROVIDER_STREAM_TIMEOUT", meaning: "Upstream provider failed to deliver its first event or went silent past the idle deadline." }
];

const ERROR_EXAMPLE = {
  "error": {
    "code": "INVALID_JSON",
    "message": "invalid inference request body"
  },
  "request_id": "36a70b2591f3670581b9d9ad4cce85fd",
  "success": false
};

const OPENAI_ERROR_EXAMPLE = {
  "error": {
    "type": "invalid_request_error",
    "message": "Only streaming is supported. Set stream to true.",
    "param": null,
    "code": "VALIDATION_ERROR"
  }
};

const ANTHROPIC_ERROR_EXAMPLE = {
  "type": "error",
  "error": {
    "type": "invalid_request_error",
    "message": "unsupported or missing anthropic-version"
  },
  "request_id": "36a70b2591f3670581b9d9ad4cce85fd"
};

const STREAM_ERROR_EXAMPLE = `event: error
data: {"code":"PROVIDER_STREAM_TIMEOUT","message":"provider stream timed out"}

event: done
data: [DONE]`;

const GUIDES = [
  { id: "tool-calling", name: "Tool calling for agents" },
  { id: "streaming", name: "Streaming" },
  { id: "routing", name: "Routing & Fallbacks" },
  { id: "errors", name: "Errors & Limits" }
];

export default function DocsContent() {
  const [activeTabMap, setActiveTabMap] = useState<Record<string, string>>(
    Object.fromEntries(ENDPOINTS.map(e => [e.id, "code"]))
  );
  const [activeSection, setActiveSection] = useState(ENDPOINTS[0].id);

  const methodColors: Record<string, string> = {
    GET: "var(--success)",
    POST: "var(--accent)",
    PUT: "var(--warn)",
    DELETE: "var(--danger)"
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const responseText = (response: unknown) =>
    typeof response === "string" ? response : JSON.stringify(response, null, 2);

  return (
    <div className="flex flex-col lg:flex-row gap-12">
      {/* ── Sidebar ── */}
      <div className="w-full lg:w-64 flex-shrink-0">
        <div className="sticky top-24 space-y-6">
          <div>
            <h3 className="text-[14px] font-semibold text-[var(--text)] mb-2 px-2">
              Introduction
            </h3>
            <a
              href="#getting-started"
              className="block px-2 py-1.5 text-[13px] text-[var(--text-2)] hover:text-[var(--text)] transition-colors"
            >
              Getting Started
            </a>
            <a
              href="#authentication"
              className="block px-2 py-1.5 text-[13px] text-[var(--text-2)] hover:text-[var(--text)] transition-colors"
            >
              Authentication
            </a>
          </div>

          <div>
            <h3 className="text-[14px] font-semibold text-[var(--text)] mb-2 px-2">
              Documentation
            </h3>
            {DOC_NAV_ITEMS.filter((item) => item.href !== "/docs").map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="block px-2 py-1.5 text-[13px] text-[var(--text-2)] hover:text-[var(--text)] transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div>
            <h3 className="text-[14px] font-semibold text-[var(--text)] mb-2 px-2">
              Guides on this page
            </h3>
            {GUIDES.map((guide) => (
              <a
                key={guide.id}
                href={`#${guide.id}`}
                className="block px-2 py-1.5 text-[13px] text-[var(--text-2)] hover:text-[var(--text)] transition-colors"
              >
                {guide.name}
              </a>
            ))}
          </div>

          {["Models", "Compatibility"].map((category) => (
            <div key={category}>
              <h3 className="text-[14px] font-semibold text-[var(--text)] mb-2 px-2">
                {category}
              </h3>
              <div className="space-y-1">
                {ENDPOINTS.filter((endpoint) => endpoint.category === category).map((endpoint) => (
                  <a
                    key={endpoint.id}
                    href={`#${endpoint.id}`}
                    onClick={() => setActiveSection(endpoint.id)}
                    className={`flex items-center gap-2.5 px-2 py-1.5 rounded-md text-[13px] transition-all ${
                      activeSection === endpoint.id
                        ? "bg-[var(--surface-hover)] text-[var(--text)] font-medium"
                        : "text-[var(--text-2)] hover:text-[var(--text)] hover:bg-[var(--surface-hover)]"
                    } ${endpoint.deprecated ? "line-through opacity-60" : ""}`}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ backgroundColor: methodColors[endpoint.method] }}
                    />
                    {endpoint.name}
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Content ── */}
      <div className="flex-1 max-w-4xl space-y-24 pb-24">
        {/* Getting Started */}
        <section id="getting-started" className="space-y-4">
          <h1 className="font-display text-[clamp(36px,5vw,48px)] leading-[1.05] text-[var(--text)]">API reference</h1>
          <p className="text-[var(--text-2)] text-lg leading-relaxed">
            Everything you need to call Basktre from your application or agent: one API key for every model, OpenAI- and Anthropic-compatible endpoints, tool calling, routing and fallbacks.
          </p>
          <p className="text-[var(--text-2)] leading-relaxed">
            Basktre is streaming-only: model replies arrive as Server-Sent Events from <a href="#model-stream" className="text-[var(--accent)] hover:underline">Model Stream</a>. Successful JSON responses use the envelope <code className="text-[13px] font-mono text-[var(--text)]">{`{ "data": ..., "request_id": ..., "success": true }`}</code>. Response examples on this page are illustrative; live values such as prices come from the API.
          </p>
          <div className="p-5 rounded-[var(--radius-lg)] bg-[var(--surface-sunken)] border border-[var(--border)] mt-8 space-y-4">
            <div>
              <span className="text-[14px] text-[var(--text-2)] block mb-1">Base URL</span>
              <code className="text-base font-mono text-[var(--text)] font-semibold">https://api.basktre.in</code>
            </div>
            <div className="flex flex-wrap gap-2 pt-2 border-t border-[var(--border)]">
              <Link href="/docs/quickstart" className="rounded-md bg-[var(--accent-light)] px-3 py-1.5 text-[13px] font-medium text-[var(--accent)] hover:underline">
                Quickstart
              </Link>
              <Link href="/docs/coding-agents" className="rounded-md border border-[var(--border)] bg-white px-3 py-1.5 text-[13px] text-[var(--text-2)] hover:text-[var(--text)]">
                Coding agents (Claude Code, Codex CLI, OpenCode, Roo Code, Aider, Cline)
              </Link>
              <Link href="/docs/billing" className="rounded-md border border-[var(--border)] bg-white px-3 py-1.5 text-[13px] text-[var(--text-2)] hover:text-[var(--text)]">
                Billing, fee &amp; GST
              </Link>
              <Link href="/docs/rate-limits" className="rounded-md border border-[var(--border)] bg-white px-3 py-1.5 text-[13px] text-[var(--text-2)] hover:text-[var(--text)]">
                Rate limits
              </Link>
              <Link href="/changelog" className="rounded-md border border-[var(--border)] bg-white px-3 py-1.5 text-[13px] text-[var(--text-2)] hover:text-[var(--text)]">
                Changelog
              </Link>
            </div>
          </div>
        </section>

        {/* Authentication */}
        <section id="authentication" className="space-y-4">
          <h2 className="text-2xl font-semibold text-[var(--text)]">Authentication</h2>
          <p className="text-[var(--text-2)] leading-relaxed">
            Requests to native model endpoints (<code className="text-[13px] font-mono text-[var(--text)]">/api/v1/models/*</code>) require your workspace API key in the <code className="text-[13px] font-mono text-[var(--text)]">api-key</code> header. OpenAI-compatible endpoints (<code className="text-[13px] font-mono text-[var(--text)]">/v1/chat/completions</code>, <code className="text-[13px] font-mono text-[var(--text)]">/v1/responses</code>, <code className="text-[13px] font-mono text-[var(--text)]">/v1/models</code>, <code className="text-[13px] font-mono text-[var(--text)]">/v1/models/:id</code>) accept <code className="text-[13px] font-mono text-[var(--text)]">Authorization: Bearer &lt;YOUR_API_KEY&gt;</code>. Anthropic-compatible endpoints (<code className="text-[13px] font-mono text-[var(--text)]">/v1/messages</code>, <code className="text-[13px] font-mono text-[var(--text)]">/v1/messages/count_tokens</code>) require <code className="text-[13px] font-mono text-[var(--text)]">anthropic-version</code> (<code className="text-[13px] font-mono text-[var(--text)]">2023-06-01</code> or <code className="text-[13px] font-mono text-[var(--text)]">2026-10-21</code>) and accept either <code className="text-[13px] font-mono text-[var(--text)]">x-api-key</code> or <code className="text-[13px] font-mono text-[var(--text)]">Authorization: Bearer &lt;YOUR_API_KEY&gt;</code>. Create and revoke these keys under <a href="/dashboard/api-keys" className="text-[var(--accent)] hover:underline">Gateway Keys</a> in the dashboard. Keys start with <code className="text-[13px] font-mono text-[var(--text)]">sk-</code> (keys created before that format keep working). A new key is shown only once, so store it securely and keep it server-side; the dashboard shows only its prefix afterwards. A revoked key, or any key of a deleted workspace, is rejected. In a BYOK workspace, your own OpenAI, Anthropic and DeepSeek keys are separate: add them under <a href="/dashboard/provider-keys" className="text-[var(--accent)] hover:underline">Provider Keys</a> (multiple keys per provider tried in priority order) and keep calling Basktre with your gateway key. Listing providers is public and does not require an API key.
          </p>
          <div className="bg-[var(--ink)] rounded-[var(--radius-lg)] p-5 font-mono text-sm overflow-x-auto space-y-1.5">
            <div className="flex items-center gap-2 mb-3 border-b border-white/10 pb-3">
              <span className="text-white/60 text-[13px]">Header Examples</span>
            </div>
            <div>
              <span className="text-white/55">api-key: </span>
              <span className="text-[#cfc4fb]">&lt;YOUR_API_KEY&gt;</span>
              <span className="text-white/45">  # /api/v1/models/*</span>
            </div>
            <div>
              <span className="text-white/55">Authorization: </span>
              <span className="text-[#cfc4fb]">Bearer &lt;YOUR_API_KEY&gt;</span>
              <span className="text-white/45">  # /v1/chat/completions, /v1/responses, /v1/models*, /v1/messages*</span>
            </div>
            <div>
              <span className="text-white/55">x-api-key + anthropic-version: </span>
              <span className="text-[#cfc4fb]">2023-06-01</span>
              <span className="text-white/45">  # /v1/messages, /v1/messages/count_tokens</span>
            </div>
          </div>
        </section>

        {/* Tool calling */}
        <section id="tool-calling" className="space-y-4">
          <h2 className="text-2xl font-semibold text-[var(--text)]">Tool calling for agents</h2>
          <p className="text-[var(--text-2)] leading-relaxed">
            Send tool definitions with a request and the model can ask your code to run them. The loop works the same through every endpoint: OpenAI-format tools on <code className="text-[13px] font-mono text-[var(--text)]">/v1/chat/completions</code> and Model Stream, Anthropic-format tools on <code className="text-[13px] font-mono text-[var(--text)]">/v1/messages</code>.
          </p>
          <ol className="space-y-3 text-[var(--text-2)] leading-relaxed list-decimal pl-5">
            <li>Send <code className="text-[13px] font-mono text-[var(--text)]">tools</code> with your messages. Use <code className="text-[13px] font-mono text-[var(--text)]">tool_choice</code> to let the model decide, require a tool, or name one.</li>
            <li>Set <code className="text-[13px] font-mono text-[var(--text)]">parallel_tool_calls</code> to let the model ask for several tools in one turn, on models that support it.</li>
            <li>Tool-call arguments stream as fragments in <code className="text-[13px] font-mono text-[var(--text)]">tool_calls</code>; join them by <code className="text-[13px] font-mono text-[var(--text)]">index</code> before you parse them.</li>
            <li>Run the tools, then send each result back as a <code className="text-[13px] font-mono text-[var(--text)]">tool</code> message with the matching <code className="text-[13px] font-mono text-[var(--text)]">tool_call_id</code> (or a <code className="text-[13px] font-mono text-[var(--text)]">tool_result</code> block on the Anthropic endpoint).</li>
            <li>Repeat until the model answers without calling a tool.</li>
          </ol>
          <p className="text-[var(--text-2)] leading-relaxed">
            Tool support, parallel calls and forced tool choice vary by model: check <code className="text-[13px] font-mono text-[var(--text)]">supports_parallel_tools</code> and <code className="text-[13px] font-mono text-[var(--text)]">supports_forced_tool_choice</code> in the <a href="#model-catalog" className="text-[var(--accent)] hover:underline">Model Catalog</a>. Add <a href="#routing" className="text-[var(--accent)] hover:underline">fallbacks</a> so a provider failure does not stop a run, and send a session ID so <code className="text-[13px] font-mono text-[var(--text)]">auto</code> keeps one model for the whole run.
          </p>
        </section>

        {/* Streaming */}
        <section id="streaming" className="space-y-4">
          <h2 className="text-2xl font-semibold text-[var(--text)]">Streaming</h2>
          <p className="text-[var(--text-2)] leading-relaxed">
            Model Stream responds with <code className="text-[13px] font-mono text-[var(--text)]">text/event-stream</code>. Each event has a name and a JSON <code className="text-[13px] font-mono text-[var(--text)]">data</code> line:
          </p>
          <ul className="space-y-3 text-[var(--text-2)] leading-relaxed list-disc pl-5">
            <li>
              <code className="text-[13px] font-mono text-[var(--accent)]">event: chunk</code>: one piece of the reply. <code className="text-[13px] font-mono text-[var(--text)]">delta</code> (text) and <code className="text-[13px] font-mono text-[var(--text)]">done</code> are always present. Depending on the request, chunks also carry <code className="text-[13px] font-mono text-[var(--text)]">reasoning_content</code> and <code className="text-[13px] font-mono text-[var(--text)]">reasoning_details</code> (model reasoning), <code className="text-[13px] font-mono text-[var(--text)]">tool_calls</code> (argument fragments to join by <code className="text-[13px] font-mono text-[var(--text)]">index</code>) and <code className="text-[13px] font-mono text-[var(--text)]">citations</code> (web search sources with url, title, cited_text, start_index and end_index).
            </li>
            <li>
              The first chunk also names the request: <code className="text-[13px] font-mono text-[var(--text)]">request_id</code>, <code className="text-[13px] font-mono text-[var(--text)]">model</code> (the provider&apos;s model ID), <code className="text-[13px] font-mono text-[var(--text)]">served_model</code> (the Basktre tag that answered) and, when a fallback answered, <code className="text-[13px] font-mono text-[var(--text)]">fallback_from</code>.
            </li>
            <li>
              The final chunk has <code className="text-[13px] font-mono text-[var(--text)]">done: true</code>, the <code className="text-[13px] font-mono text-[var(--text)]">finish_reason</code> and <code className="text-[13px] font-mono text-[var(--text)]">usage</code> (prompt_tokens, completion_tokens, total_tokens). When prompt caching was used, usage also includes <code className="text-[13px] font-mono text-[var(--text)]">prompt_tokens_details</code> with cached_tokens and cache_write_tokens.
            </li>
            <li>
              <code className="text-[13px] font-mono text-[var(--accent)]">event: done</code> with <code className="text-[13px] font-mono text-[var(--text)]">data: [DONE]</code> closes the stream.
            </li>
            <li>
              <code className="text-[13px] font-mono text-[var(--accent)]">event: error</code> with <code className="text-[13px] font-mono text-[var(--text)]">{`{"code", "message"}`}</code> reports a failure after the stream has opened, and is followed by <code className="text-[13px] font-mono text-[var(--text)]">event: done</code>. Failures before the stream opens are returned as a normal JSON error (see <a href="#errors" className="text-[var(--accent)] hover:underline">Errors &amp; Limits</a>).
            </li>
          </ul>
          <p className="text-[var(--text-2)] leading-relaxed">
            While a model thinks, keepalives are sent: once the provider has started responding, 15 seconds without visible output opens the stream, and a keepalive follows every 15 seconds. This applies to Model Stream and the <code className="text-[13px] font-mono text-[var(--text)]">/v1</code> inference routes. A failure after that arrives as an error event inside a <code className="text-[13px] font-mono text-[var(--text)]">200</code> stream. Nothing is sent while Basktre can still move to another key or fallback model (up to 60 seconds per attempt, and attempts run one after another). See <Link href="/docs/interrupted-streams" className="text-[var(--accent)] hover:underline">Interrupted streams</Link> for billing.
          </p>
          <div className="bg-[var(--ink)] rounded-[var(--radius-lg)] p-5 font-mono text-sm overflow-x-auto">
            <div className="flex items-center gap-2 mb-3 border-b border-white/10 pb-3">
              <span className="text-white/60 text-[13px]">Error Event Example</span>
            </div>
            <pre className="text-[13px] text-[#cfc4fb] leading-relaxed whitespace-pre">{STREAM_ERROR_EXAMPLE}</pre>
          </div>
        </section>

        {/* Routing & Fallbacks */}
        <section id="routing" className="space-y-4">
          <h2 className="text-2xl font-semibold text-[var(--text)]">Routing &amp; Fallbacks</h2>
          <ul className="space-y-3 text-[var(--text-2)] leading-relaxed list-disc pl-5">
            <li>
              <span className="text-[var(--text)] font-medium">Auto routing.</span> Set <code className="text-[13px] font-mono text-[var(--text)]">&quot;model&quot;: &quot;auto&quot;</code> and Basktre picks a cost-effective model for the request, considering only models that support the tools you send. <code className="text-[13px] font-mono text-[var(--text)]">workspace.auto_model</code> in the Model Catalog tells you whether auto routing is available to your workspace.
            </li>
            <li>
              <span className="text-[var(--text)] font-medium">Conversations.</span> Once auto routing picks a model, the same conversation keeps that model on later turns. Basktre identifies the conversation by <code className="text-[13px] font-mono text-[var(--text)]">session_id</code>, then the <code className="text-[13px] font-mono text-[var(--text)]">x-session-id</code> header, then <code className="text-[13px] font-mono text-[var(--text)]">prompt_cache_key</code>, and otherwise from the messages themselves. The choice expires after a period of inactivity (60 minutes by default).
            </li>
            <li>
              <span className="text-[var(--text)] font-medium">Fallbacks.</span> If your workspace has a fallback rule for the requested model and that model fails before it produces output, Basktre tries the rule&apos;s fallback models in order. The <code className="text-[13px] font-mono text-[var(--text)]">X-Basktre-Served-Model</code> response header names the model that answered, and <code className="text-[13px] font-mono text-[var(--text)]">X-Basktre-Fallback-From</code> is added when a fallback answered; the first chunk repeats both as served_model and fallback_from. Send <code className="text-[13px] font-mono text-[var(--text)]">{`"fallback": { "enabled": false }`}</code> to skip the rule for one request. Set rules under Settings in the dashboard: up to 3 fallbacks per model, and a model cannot be its own fallback.
            </li>
            <li>
              <span className="text-[var(--text)] font-medium">BYOK keys.</span> When a BYOK workspace has several keys for a provider, a provider-side failure on one key before the model produces output (bad key, rate limit, outage) moves the request to the next key, before any fallback model is tried.
            </li>
          </ul>
        </section>

        {/* Errors & Limits */}
        <section id="errors" className="space-y-4">
          <h2 className="text-2xl font-semibold text-[var(--text)]">Errors &amp; Limits</h2>
          <p className="text-[var(--text-2)] leading-relaxed">
            Errors raised before the stream opens return a non-2xx HTTP status with a JSON body formatted for the route family. Native routes (<code className="text-[13px] font-mono text-[var(--text)]">/api/v1/*</code>) return <code className="text-[13px] font-mono text-[var(--text)]">error.code</code> and <code className="text-[13px] font-mono text-[var(--text)]">request_id</code>; OpenAI and Responses routes (<code className="text-[13px] font-mono text-[var(--text)]">/v1/chat/completions</code>, <code className="text-[13px] font-mono text-[var(--text)]">/v1/responses</code>, <code className="text-[13px] font-mono text-[var(--text)]">/v1/models*</code>) return <code className="text-[13px] font-mono text-[var(--text)]">error.type</code>, <code className="text-[13px] font-mono text-[var(--text)]">error.message</code>, <code className="text-[13px] font-mono text-[var(--text)]">error.param</code>, and <code className="text-[13px] font-mono text-[var(--text)]">error.code</code>; Anthropic routes (<code className="text-[13px] font-mono text-[var(--text)]">/v1/messages*</code>) return Anthropic&apos;s <code className="text-[13px] font-mono text-[var(--text)]">{`{"type":"error","error":{"type","message"},"request_id"}`}</code> envelope. Provider key, billing, and upstream 5xx messages are sanitized before reaching the caller.
          </p>
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="bg-[var(--ink)] rounded-[var(--radius-lg)] p-4 font-mono text-xs overflow-x-auto">
              <div className="mb-2 border-b border-white/10 pb-2 text-white/60">Native (/api/v1/*)</div>
              <pre className="text-[#cfc4fb] leading-relaxed whitespace-pre">{JSON.stringify(ERROR_EXAMPLE, null, 2)}</pre>
            </div>
            <div className="bg-[var(--ink)] rounded-[var(--radius-lg)] p-4 font-mono text-xs overflow-x-auto">
              <div className="mb-2 border-b border-white/10 pb-2 text-white/60">OpenAI &amp; Responses (/v1/*)</div>
              <pre className="text-[#cfc4fb] leading-relaxed whitespace-pre">{JSON.stringify(OPENAI_ERROR_EXAMPLE, null, 2)}</pre>
            </div>
            <div className="bg-[var(--ink)] rounded-[var(--radius-lg)] p-4 font-mono text-xs overflow-x-auto">
              <div className="mb-2 border-b border-white/10 pb-2 text-white/60">Anthropic (/v1/messages*)</div>
              <pre className="text-[#cfc4fb] leading-relaxed whitespace-pre">{JSON.stringify(ANTHROPIC_ERROR_EXAMPLE, null, 2)}</pre>
            </div>
          </div>
          <div className="overflow-x-auto rounded-xl border border-[var(--border)]">
            <table className="w-full text-left text-[14px]">
              <thead className="bg-[var(--surface-sunken)] text-[var(--text-3)] text-[13px]">
                <tr>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Codes</th>
                  <th className="px-4 py-3 font-medium">Meaning</th>
                </tr>
              </thead>
              <tbody>
                {ERROR_CODES.map((row) => (
                  <tr key={row.status} className="border-t border-[var(--border)] align-top">
                    <td className="px-4 py-3 font-mono text-[var(--text)] font-semibold">{row.status}</td>
                    <td className="px-4 py-3 font-mono text-[var(--accent)] break-words">{row.codes}</td>
                    <td className="px-4 py-3 text-[var(--text-2)] leading-relaxed">{row.meaning}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[var(--text-2)] leading-relaxed">
            Default limits: request bodies up to <strong className="text-[var(--text)]">16 MiB</strong> (<code className="text-[13px] font-mono text-[var(--text)]">16,777,216</code> bytes; larger requests return <code className="text-[13px] font-mono text-[var(--text)]">413</code>); first visible event within <strong className="text-[var(--text)]">120 seconds</strong> (<strong className="text-[var(--text)]">60 seconds</strong> on non-final fallback attempts); idle gap between events up to <strong className="text-[var(--text)]">60 seconds</strong>, with keepalives every <strong className="text-[var(--text)]">15 seconds</strong>; total request timeout <strong className="text-[var(--text)]">900 seconds (15 minutes)</strong>. See <Link href="/docs/rate-limits" className="text-[var(--accent)] hover:underline">Rate limits</Link> for per-IP, per-minute, concurrent stream, and monthly token limits.
          </p>
        </section>

        {/* Endpoints */}
        {ENDPOINTS.map((endpoint) => (
          <section key={endpoint.id} id={endpoint.id} className="space-y-8 pt-8">
            <div className="border-b border-[var(--border)] pb-6">
              <div className="flex items-center gap-3 mb-4">
                <span
                  className="rounded-md border px-2 py-0.5 font-mono text-[12px] font-semibold"
                  style={{ color: methodColors[endpoint.method], borderColor: "currentColor" }}
                >
                  {endpoint.method}
                </span>
                <code className="text-[13px] font-mono text-[var(--text-3)] bg-[var(--surface-hover)] px-3 py-1 rounded-full border border-[var(--border)]">
                  {endpoint.path}
                </code>
                {endpoint.deprecated && (
                  <span className="rounded-md bg-[var(--danger-light)] px-2 py-0.5 text-[12px] font-medium text-[var(--danger)]">
                    Deprecated
                  </span>
                )}
              </div>
              <h2 className="text-2xl font-semibold text-[var(--text)]">{endpoint.name}</h2>
              <p className="text-[var(--text-2)] leading-relaxed mt-4 max-w-2xl">{endpoint.description}</p>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-12 mt-8">
              {/* Left: Params & Details */}
              <div className="space-y-10">
                {endpoint.headers.length > 0 && (
                  <div>
                    <h3 className="text-[16px] font-semibold text-[var(--text)] mb-4">Headers</h3>
                    <div className="space-y-4">
                      {endpoint.headers.map((h) => (
                        <div key={h.name} className="flex flex-col gap-1.5">
                          <div className="flex items-center gap-2">
                            <code className="text-[14px] font-mono text-[var(--text)] font-semibold">{h.name}</code>
                            {h.required && <span className="text-[12px] font-medium text-[var(--danger)]">required</span>}
                          </div>
                          <p className="text-[14px] text-[var(--text-2)] leading-relaxed">{h.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {endpoint.query && endpoint.query.length > 0 && (
                  <div>
                    <h3 className="text-[16px] font-semibold text-[var(--text)] mb-4">Query Parameters</h3>
                    <div className="space-y-6">
                      {endpoint.query.map((p) => (
                        <div key={p.name} className="relative pl-4 border-l-2 border-[var(--border)] py-1">
                          <div className="flex items-center gap-3 mb-1.5">
                            <code className="text-[14px] font-mono text-[var(--text)] font-semibold">{p.name}</code>
                            <span className="text-[11px] text-[var(--text-3)] font-mono opacity-80">{p.type}</span>
                            {p.required && <span className="text-[12px] font-medium text-[var(--danger)]">required</span>}
                          </div>
                          <p className="text-[14px] text-[var(--text-2)] leading-relaxed">{p.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {endpoint.params.length > 0 && (
                  <div>
                    <h3 className="text-[16px] font-semibold text-[var(--text)] mb-4">Body Parameters</h3>
                    <div className="space-y-6">
                      {endpoint.params.map((p) => (
                        <div key={p.name} className="relative pl-4 border-l-2 border-[var(--border)] py-1">
                          <div className="flex items-center gap-3 mb-1.5">
                            <code className="text-[14px] font-mono text-[var(--text)] font-semibold">{p.name}</code>
                            <span className="text-[11px] text-[var(--text-3)] font-mono opacity-80">{p.type}</span>
                            {p.required && <span className="text-[12px] font-medium text-[var(--danger)]">required</span>}
                          </div>
                          <p className="text-[14px] text-[var(--text-2)] leading-relaxed">{p.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right: Code & Response Tabs */}
              <div className="bg-[var(--ink)] rounded-[var(--radius-lg)] overflow-hidden flex flex-col h-fit xl:sticky xl:top-24">
                <div className="flex items-center gap-1 p-2 bg-white/5 border-b border-white/5">
                  {["code", "response"].map((tab) => (
                    <button
                      key={tab}
                      onClick={() => setActiveTabMap(prev => ({ ...prev, [endpoint.id]: tab }))}
                      className={`px-3 py-1.5 rounded-md text-[13px] font-medium transition-colors ${
                        activeTabMap[endpoint.id] === tab
                          ? "bg-white/10 text-white"
                          : "text-white/55 hover:text-white/80"
                      }`}
                    >
                      {tab === "code" ? "Request" : "Response"}
                    </button>
                  ))}
                  <button
                    onClick={() => copyToClipboard(activeTabMap[endpoint.id] === "code" ? endpoint.code : responseText(endpoint.response))}
                    className="ml-auto p-2 text-white/30 hover:text-white/60 transition-colors"
                    title="Copy to clipboard"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                    </svg>
                  </button>
                </div>

                <div className="p-6 overflow-auto max-h-[500px] scrollbar-thin scrollbar-thumb-white/10">
                  {activeTabMap[endpoint.id] === "code" ? (
                    <pre className="font-mono text-[13px] text-white/85 leading-relaxed whitespace-pre-wrap">
                      {endpoint.code}
                    </pre>
                  ) : (
                    <pre className="font-mono text-[13px] text-[#cfc4fb] leading-relaxed whitespace-pre">
                      {responseText(endpoint.response)}
                    </pre>
                  )}
                </div>
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
