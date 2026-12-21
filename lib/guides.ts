/**
 * Coding-agent setup guides. Rendered by app/(public)/guides, listed in the
 * sitemap, footer and llms-full.txt. Text may use `backticks` for inline code.
 * Only agents tested end to end through Basktre belong here (see
 * .claude/basktre-facts.md); untested editor extensions live in UNTESTED_GUIDES.
 */

export type GuideStep = { name: string; text: string; code?: string };
export type GuideSection = { heading: string; answer: string; code?: string };
export type GuideFaq = { question: string; answer: string };

export type Guide = {
  slug: string;
  name: string;
  /** H1. */
  title: string;
  metaTitle: string;
  description: string;
  /** Direct 40–60 word answer shown under the H1. */
  intro: string;
  endpoint: string;
  baseUrl: string;
  steps: GuideStep[];
  sections: GuideSection[];
  faqs: GuideFaq[];
  updated: string;
};

const KEY_STEP: GuideStep = {
  name: "Create a Basktre key",
  text: "Sign in at basktre.in and create a gateway key under API keys. It starts with `sk-` and is shown once, so store it somewhere safe. New accounts get $1 of free credit, or create a BYOK workspace and add your own provider keys."
};

const BYOK_SECTION = (provider: string): GuideSection => ({
  heading: `Can I use my own ${provider} key?`,
  answer: `Yes. Create a BYOK workspace, add up to three ${provider} keys under Provider keys, and keep your Basktre key in the agent. Basktre charges $0 for BYOK traffic, with no monthly call cap. If one key is rate-limited or down before streaming starts, the next key takes over. Limits are 300 requests per minute and 50 concurrent streams.`
});

const LOGGING_FAQ: GuideFaq = {
  question: "Does Basktre store my code or prompts?",
  answer:
    "No. Basktre forwards each request to the model provider and does not store prompt or response bodies. It keeps token counts, cost, the model used, status and timing for billing. The provider's own data terms still apply to the request."
};

export const GUIDES: Guide[] = [
  {
    slug: "claude-code",
    name: "Claude Code",
    title: "Use Claude Code with Basktre",
    metaTitle: "Claude Code with a Custom API Gateway: Setup Guide",
    description:
      "Run Claude Code through Basktre: set ANTHROPIC_BASE_URL to https://api.basktre.in, keep prompt caching, add fallbacks, and pay $0 with your own Anthropic key.",
    intro:
      "Set `ANTHROPIC_BASE_URL` to `https://api.basktre.in` and `ANTHROPIC_API_KEY` to a Basktre key. Claude Code then streams through Basktre's Anthropic-compatible Messages endpoint, with prompt caching, fallbacks and no prompt logging. We tested this setup end to end in December 2026.",
    endpoint: "/v1/messages",
    baseUrl: "https://api.basktre.in",
    steps: [
      KEY_STEP,
      {
        name: "Point Claude Code at Basktre",
        text: "Export these variables in the shell where you run Claude Code, or add them to your shell profile.",
        code: `export ANTHROPIC_BASE_URL="https://api.basktre.in"
export ANTHROPIC_API_KEY="sk-YOUR_BASKTRE_KEY"
export ANTHROPIC_MODEL="claude-sonnet-4-6"
export ANTHROPIC_DEFAULT_HAIKU_MODEL="claude-haiku-4-5"`
      },
      {
        name: "Start a session",
        text: "Run `claude` in your project. Requests show up on the Usage page of the dashboard within a few seconds.",
        code: "claude"
      }
    ],
    sections: [
      {
        heading: "Which base URL does Claude Code need?",
        answer:
          "Use `https://api.basktre.in` with no `/v1` on the end, because Claude Code adds `/v1/messages` and `/v1/messages/count_tokens` itself. Basktre accepts the `x-api-key` header Claude Code sends, together with `anthropic-version: 2023-06-01`. Every response streams, which is how Claude Code calls the API anyway."
      },
      {
        heading: "Which models can Claude Code use?",
        answer:
          "Use Claude tags such as `claude-sonnet-4-6`, `claude-opus-4-7` or `claude-haiku-4-5`. Basktre can translate Messages requests for OpenAI and DeepSeek tags, but Anthropic does not support Claude Code on non-Claude models, so keep agent work on Claude. `ANTHROPIC_DEFAULT_HAIKU_MODEL` sets the model for background tasks."
      },
      {
        heading: "What does a Claude Code session cost?",
        answer:
          "The first request of a session costs the most. Claude Code sends a system prompt of about 27,000 tokens, which is written to Anthropic's prompt cache and read back on later turns at the cheaper cached-input price. Managed workspaces pay listed token prices from the USD wallet. BYOK traffic costs $0 from Basktre."
      },
      BYOK_SECTION("Anthropic")
    ],
    faqs: [
      LOGGING_FAQ,
      {
        question: "Can I add a fallback model for Claude Code?",
        answer:
          "Yes. In workspace settings, give `claude-sonnet-4-6` up to three fallback models. If it fails before the first output, Basktre tries them in order and names the model that answered in the `X-Basktre-Served-Model` header. Pick Claude models as fallbacks for agent work."
      }
    ],
    updated: "2026-12-21"
  },
  {
    slug: "codex-cli",
    name: "Codex CLI",
    title: "Use Codex CLI with Basktre",
    metaTitle: "Codex CLI Custom Provider Setup (Responses API)",
    description:
      "Configure Codex CLI with a custom Basktre provider in config.toml. Use GPT, Claude or DeepSeek models over a streaming, stateless Responses API.",
    intro:
      "Add a custom provider to `~/.codex/config.toml` with `base_url = \"https://api.basktre.in/v1\"` and `wire_api = \"responses\"`. Codex CLI then streams through Basktre's Responses endpoint, and you can choose GPT, Claude or DeepSeek models with one key. We tested this setup end to end in December 2026.",
    endpoint: "/v1/responses",
    baseUrl: "https://api.basktre.in/v1",
    steps: [
      KEY_STEP,
      {
        name: "Add Basktre as a provider",
        text: "Edit `~/.codex/config.toml`.",
        code: `model = "gpt-5.2"
model_provider = "basktre"
# web_search = "live"   # turns on web search for Claude and DeepSeek models

[model_providers.basktre]
name = "Basktre"
base_url = "https://api.basktre.in/v1"
env_key = "BASKTRE_API_KEY"
wire_api = "responses"`
      },
      {
        name: "Export the key and start Codex",
        text: "Codex reads the key from the variable named in `env_key`.",
        code: `export BASKTRE_API_KEY="sk-YOUR_BASKTRE_KEY"
codex`
      }
    ],
    sections: [
      {
        heading: "Why does Codex CLI use the Responses API?",
        answer:
          "Codex CLI talks to OpenAI's Responses API, so the provider needs `wire_api = \"responses\"`. Basktre serves `POST /v1/responses` as a streaming-only, stateless endpoint. It keeps no conversation state, so it rejects `store: true`, `previous_response_id` and `item_reference` with HTTP 400. The configuration above works within those rules."
      },
      {
        heading: "How does web search work in Codex CLI?",
        answer:
          "By default, Codex CLI searches the web from a cache. Claude and DeepSeek models can only search the live web, so Basktre leaves the cached search tool out for them and the model cannot search. Set `web_search = \"live\"` in config.toml to turn search on. `deepseek-v4-pro` has no web search."
      },
      {
        heading: "Which Codex tools work through Basktre?",
        answer:
          "Function, custom, namespace and web search tools work. Custom tools run on every model, but a custom tool's grammar is added to its description rather than enforced, so check what your tool receives. Tool types Basktre does not support, such as `local_shell`, return HTTP 400 with the type named in the error."
      },
      BYOK_SECTION("OpenAI")
    ],
    faqs: [
      LOGGING_FAQ,
      {
        question: "Can Codex CLI use Claude models through Basktre?",
        answer:
          "Yes. Set `model` in config.toml to a Claude tag such as `claude-sonnet-4-6`. Basktre translates the Responses request for Anthropic. Turn on `web_search = \"live\"` if you want the model to search the web."
      }
    ],
    updated: "2026-12-21"
  },
  {
    slug: "opencode",
    name: "OpenCode",
    title: "Use OpenCode with Basktre",
    metaTitle: "OpenCode Custom Provider Setup for GPT, Claude & DeepSeek",
    description:
      "Add Basktre to opencode.json as an OpenAI-compatible provider, or use the Anthropic provider for native Claude prompt caching. Tested December 2026.",
    intro:
      "Add Basktre to `opencode.json` as a provider using `@ai-sdk/openai-compatible` with `baseURL` set to `https://api.basktre.in/v1`. OpenCode then streams GPT, Claude and DeepSeek models through one key. For native Claude prompt caching, use OpenCode's Anthropic provider instead. We tested both in December 2026.",
    endpoint: "/v1/chat/completions",
    baseUrl: "https://api.basktre.in/v1",
    steps: [
      KEY_STEP,
      {
        name: "Add the provider to opencode.json",
        text: "Use the project's `opencode.json` or `~/.config/opencode/opencode.json`.",
        code: `{
  "$schema": "https://opencode.ai/config.json",
  "provider": {
    "basktre": {
      "npm": "@ai-sdk/openai-compatible",
      "name": "Basktre",
      "options": {
        "baseURL": "https://api.basktre.in/v1",
        "apiKey": "{env:BASKTRE_API_KEY}"
      },
      "models": {
        "claude-sonnet-4-6": { "name": "Claude Sonnet 4.6" },
        "gpt-5.2": { "name": "GPT-5.2" },
        "deepseek-v4-flash": { "name": "DeepSeek V4 Flash" }
      }
    }
  }
}`
      },
      {
        name: "Export the key and start OpenCode",
        text: "OpenCode reads the key through `{env:BASKTRE_API_KEY}`.",
        code: `export BASKTRE_API_KEY="sk-YOUR_BASKTRE_KEY"
opencode`
      }
    ],
    sections: [
      {
        heading: "Should I use the OpenAI-compatible or the Anthropic provider?",
        answer:
          "The OpenAI-compatible provider covers every model with one config and is the simplest start. For Claude-heavy work, configure OpenCode's `anthropic` provider with base URL `https://api.basktre.in/v1` to keep Anthropic's native prompt caching. Unlike Claude Code, OpenCode's Anthropic provider needs the `/v1` on the end."
      },
      {
        heading: "Which small model should OpenCode use?",
        answer:
          "OpenCode uses a small model for titles and summaries, and its default may not be in Basktre's catalog. With the Anthropic provider, set `small_model` to `anthropic/claude-haiku-4-5`. With the OpenAI-compatible provider, set it to a cheap model from your list, such as `basktre/deepseek-v4-flash`."
      },
      {
        heading: "Does model auto work in OpenCode?",
        answer:
          "In managed workspaces you can add `auto` to the models list and Basktre picks a cost-effective model per conversation. It can pick a small model, so name a model yourself for changes across several files. BYOK workspaces cannot use `auto`; list the catalog tags you want instead."
      },
      BYOK_SECTION("OpenAI, Anthropic or DeepSeek")
    ],
    faqs: [LOGGING_FAQ],
    updated: "2026-12-21"
  },
  {
    slug: "aider",
    name: "Aider",
    title: "Use Aider with Basktre",
    metaTitle: "Aider with an OpenAI-Compatible API Base: Setup Guide",
    description:
      "Run Aider through Basktre with OPENAI_API_BASE and an openai/ model prefix. Covers streaming, --no-auto-commits and reasoning effort. Tested December 2026.",
    intro:
      "Set `OPENAI_API_BASE` to `https://api.basktre.in/v1`, use a Basktre key as `OPENAI_API_KEY`, and run Aider with a catalog tag prefixed by `openai/`, for example `openai/claude-sonnet-4-6`. Add `--no-auto-commits` and keep streaming on. We tested this setup end to end in December 2026.",
    endpoint: "/v1/chat/completions",
    baseUrl: "https://api.basktre.in/v1",
    steps: [
      KEY_STEP,
      {
        name: "Point Aider at Basktre and start it",
        text: "The `openai/` prefix tells Aider to send OpenAI Chat Completions requests to the base URL.",
        code: `export OPENAI_API_BASE="https://api.basktre.in/v1"
export OPENAI_API_KEY="sk-YOUR_BASKTRE_KEY"

aider --model openai/claude-sonnet-4-6 --no-auto-commits`
      }
    ],
    sections: [
      {
        heading: "Why does Aider need the openai/ prefix?",
        answer:
          "The prefix tells Aider to treat the model as an OpenAI-compatible endpoint and send Chat Completions requests to `OPENAI_API_BASE`. Without it, Aider may try the model's own provider directly. Any Basktre catalog tag works after the prefix: `openai/gpt-5.2`, `openai/claude-sonnet-4-6` or `openai/deepseek-v4-flash`."
      },
      {
        heading: "Why turn off auto-commits?",
        answer:
          "Aider asks for its commit messages without streaming, and Basktre rejects every non-streaming request with HTTP 400. So automatic commits would get no message. `--no-auto-commits` turns them off and you commit yourself. For the same reason, never pass `--no-stream`, since Aider's normal edits already stream."
      },
      {
        heading: "Can I set reasoning effort in Aider?",
        answer:
          "Yes, with `--reasoning-effort`, but only on models that support reasoning. Check the model's entry in the Model Catalog first. Basktre rounds the effort to the nearest level the model accepts. On models without reasoning, leave the flag off rather than relying on it being ignored."
      },
      BYOK_SECTION("OpenAI, Anthropic or DeepSeek")
    ],
    faqs: [LOGGING_FAQ],
    updated: "2026-12-21"
  },
  {
    slug: "cline-cli",
    name: "Cline CLI",
    title: "Use the Cline CLI with Basktre",
    metaTitle: "Cline CLI with an OpenAI-Compatible Base URL: Setup",
    description:
      "Connect the Cline command line to Basktre with the OpenAI Compatible provider and base URL https://api.basktre.in/v1. Tested December 2026.",
    intro:
      "In the Cline command line, run `cline auth`, choose the OpenAI Compatible provider, and enter `https://api.basktre.in/v1` as the base URL, a Basktre key, and a catalog model ID. Cline then streams GPT, Claude or DeepSeek models through Basktre. We tested this setup end to end in December 2026.",
    endpoint: "/v1/chat/completions",
    baseUrl: "https://api.basktre.in/v1",
    steps: [
      KEY_STEP,
      { name: "Install the Cline CLI", text: "Install it globally with npm.", code: "npm i -g cline" },
      {
        name: "Configure the provider",
        text: "Run `cline auth`. Pick OpenAI Compatible, then enter the base URL `https://api.basktre.in/v1`, your `sk-` key, and a model ID such as `claude-sonnet-4-6`.",
        code: "cline auth"
      },
      { name: "Start Cline", text: "Run `cline` in your project.", code: "cline" }
    ],
    sections: [
      {
        heading: "Which Cline provider should I pick?",
        answer:
          "Pick OpenAI Compatible. The Cline command line accepts a custom base URL only for that provider, so it is the way to reach Basktre. Use `https://api.basktre.in/v1` as the base URL and any catalog tag as the model ID. Requests go to Basktre's streaming Chat Completions endpoint."
      },
      {
        heading: "What does not work in the Cline CLI?",
        answer:
          "Anthropic and DeepSeek models reject `response_format` with `type: \"json_schema\"` and return HTTP 400, so features that ask for strict JSON schemas need an OpenAI model. Requests must stream, which Cline does by default. `auto` works only in managed workspaces, not BYOK."
      },
      BYOK_SECTION("OpenAI, Anthropic or DeepSeek")
    ],
    faqs: [LOGGING_FAQ],
    updated: "2026-12-21"
  }
];

export type UntestedGuide = { name: string; summary: string; steps: string[]; note: string };

/** Setup notes for editor extensions we have NOT tested. Label them as such. */
export const UNTESTED_GUIDES: UntestedGuide[] = [
  {
    name: "Cline editor extension",
    summary: "Settings for the Cline extension in VS Code. Not tested by us yet.",
    steps: [
      "Open Cline settings and set API Provider to OpenAI Compatible.",
      "Set Base URL to `https://api.basktre.in/v1`.",
      "Paste your Basktre key (`sk-...`) as the API Key.",
      "Set Model ID to a catalog tag such as `claude-sonnet-4-6` or `gpt-4o`."
    ],
    note:
      "For native Anthropic `cache_control` on Claude models, the extension can instead use the Anthropic provider with custom base URL `https://api.basktre.in`."
  },
  {
    name: "Roo Code editor extension",
    summary: "Settings for the Roo Code extension in VS Code. Not tested by us yet.",
    steps: [
      "Set API Provider to OpenAI Compatible.",
      "Set Base URL to `https://api.basktre.in/v1`.",
      "Paste your Basktre key (`sk-...`) into API Key.",
      "Set Model ID to a catalog tag such as `claude-sonnet-4-6`, `gpt-5.2` or `deepseek-v4-flash`.",
      "Keep streaming on."
    ],
    note:
      "For Anthropic-format prompt caching, select the Anthropic provider and set a custom base URL of `https://api.basktre.in`, without `/v1`."
  }
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((g) => g.slug === slug);
}
