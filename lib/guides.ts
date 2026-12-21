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
  /** Month we last ran the guide end to end, shown as its status. Bump it only after re-running. */
  tested: string;
};

const KEY_STEP: GuideStep = {
  name: "Create a Basktre key",
  text: "Sign in at basktre.in and create a gateway key under API keys. It starts with `sk-` and is shown once, so store it somewhere safe. New accounts get $1 of free credit, or create a BYOK workspace and add your own provider keys."
};

const BYOK_SECTION = (provider: string): GuideSection => ({
  heading: `Can I use my own ${provider} key?`,
  answer: `Yes. Create a BYOK workspace, add up to three ${provider} keys under Provider keys and keep your Basktre key in the agent. Basktre charges $0, with no monthly call cap. If one key is rate-limited or down before streaming starts, the next key takes over. Limits are 300 requests per minute and 50 concurrent streams.`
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
      "Run Claude Code through Basktre: set ANTHROPIC_BASE_URL to https://api.basktre.in, pick a Claude model, cap output tokens and keep prompt caching.",
    intro:
      "Set `ANTHROPIC_BASE_URL` to `https://api.basktre.in`, set `ANTHROPIC_MODEL` to a Claude tag such as `claude-sonnet-4-6`, and give Claude Code a Basktre key. Claude Code then streams through Basktre's Anthropic-compatible Messages endpoint with prompt caching.",
    endpoint: "/v1/messages",
    baseUrl: "https://api.basktre.in",
    steps: [
      KEY_STEP,
      {
        name: "Add Basktre to your project settings",
        text: "Save your key in `~/.basktre-key`, then put this in `.claude/settings.json` in your project, or in `~/.claude/settings.json` for every project. Claude Code runs `apiKeyHelper` to read the key, so the key stays out of the settings file. On Windows, `cat` is usually not available to Claude Code: use `\"apiKeyHelper\": \"type \\\"%USERPROFILE%\\\\.basktre-key\\\"\"` instead.",
        code: `{
  "apiKeyHelper": "cat ~/.basktre-key",
  "env": {
    "ANTHROPIC_BASE_URL": "https://api.basktre.in",
    "ANTHROPIC_MODEL": "claude-sonnet-4-6",
    "ANTHROPIC_DEFAULT_HAIKU_MODEL": "claude-haiku-4-5",
    "CLAUDE_CODE_MAX_OUTPUT_TOKENS": "8000"
  }
}`
      },
      {
        name: "Or use environment variables",
        text: "Instead of the settings file, export the same values in the shell where you run Claude Code. In PowerShell, write each one as `$env:NAME=\"value\"`.",
        code: `export ANTHROPIC_BASE_URL="https://api.basktre.in"
export ANTHROPIC_API_KEY="sk-YOUR_BASKTRE_KEY"
export ANTHROPIC_MODEL="claude-sonnet-4-6"
export ANTHROPIC_DEFAULT_HAIKU_MODEL="claude-haiku-4-5"
export CLAUDE_CODE_MAX_OUTPUT_TOKENS="8000"`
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
          "Use `https://api.basktre.in` with no `/v1` on the end, because Claude Code adds `/v1/messages` and `/v1/messages/count_tokens` itself. With `/v1` added, every request fails and Claude Code reports \"There's an issue with the selected model\", which hides the real cause. Basktre accepts both the `x-api-key` and the `Authorization: Bearer` header."
      },
      {
        heading: "Why is ANTHROPIC_MODEL required?",
        answer:
          "Without it, Claude Code asks for its own default model, which may not be in Basktre's catalog. That request fails, Claude Code retries it without streaming, and you see \"Only streaming is supported\" instead of the real error. Set `ANTHROPIC_MODEL` to a catalog tag. `GET https://api.basktre.in/v1/models` with your key lists them."
      },
      {
        heading: "Why cap output tokens?",
        answer:
          "Before each request, Basktre holds the cost of the full output limit in your wallet and settles the actual cost after the reply. Claude Code asks for 32,000 output tokens by default, which on a small balance can return HTTP 402 even for a short prompt. `CLAUDE_CODE_MAX_OUTPUT_TOKENS` between 4000 and 8000 avoids that. A value of 1000 was too low in our tests and caused HTTP 400s."
      },
      {
        heading: "Which models can Claude Code use?",
        answer:
          "Use Claude tags such as `claude-sonnet-4-6`, `claude-opus-4-7` or `claude-haiku-4-5`. GPT and DeepSeek tags also answered in our tests, but without prompt caching, so every turn resends the full 14,000 to 16,000 token prompt at the normal input price. Anthropic does not support Claude Code on non-Claude models, so keep agent work on Claude."
      },
      {
        heading: "What does a Claude Code session cost?",
        answer:
          "The first request of a session costs the most. Claude Code sends a system prompt of about 27,000 tokens, which is written to Anthropic's prompt cache and read back on later turns at the cheaper cached-input price. Managed workspaces pay listed token prices from the USD wallet. BYOK traffic costs $0 from Basktre."
      },
      {
        heading: "What do common errors mean?",
        answer:
          "\"Only streaming is supported\" usually means the model name is wrong: check `ANTHROPIC_MODEL`. HTTP 402 means the balance cannot hold the request: top up, or lower `CLAUDE_CODE_MAX_OUTPUT_TOKENS`. \"Not logged in\" means Claude Code found no key: check `apiKeyHelper` or `ANTHROPIC_API_KEY`. \"Your apiKeyHelper script is failing\" means the command could not read the key file; on Windows, use the `type` form above."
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
    updated: "2026-12-21",
    tested: "December 2026"
  },
  {
    slug: "codex-cli",
    name: "Codex CLI",
    title: "Use Codex CLI with Basktre",
    metaTitle: "Codex CLI Custom Provider Setup (Responses API)",
    description:
      "Add Basktre to Codex CLI as a profile with a custom provider. Use GPT, Claude or DeepSeek models over a streaming, stateless Responses API.",
    intro:
      "Save a Basktre profile as `~/.codex/basktre.config.toml` with `base_url = \"https://api.basktre.in/v1\"`, then run `codex --profile basktre`. Codex CLI streams through Basktre's Responses endpoint, and your normal Codex setup stays as it is.",
    endpoint: "/v1/responses",
    baseUrl: "https://api.basktre.in/v1",
    steps: [
      KEY_STEP,
      {
        name: "Create the Basktre profile",
        text: "Save this as `~/.codex/basktre.config.toml`. Keep `apps = false` if you sign in to Codex with ChatGPT.",
        code: `model = "gpt-5.2"
model_provider = "basktre"
# web_search = "live"   # live search for Claude and deepseek-v4-flash

[model_providers.basktre]
name = "Basktre"
base_url = "https://api.basktre.in/v1"
env_key = "BASKTRE_API_KEY"
wire_api = "responses"

[features]
apps = false`
      },
      {
        name: "Export the key and start Codex",
        text: "Codex reads the key from the variable named in `env_key`. In PowerShell, use `$env:BASKTRE_API_KEY=\"sk-YOUR_BASKTRE_KEY\"`.",
        code: `export BASKTRE_API_KEY="sk-YOUR_BASKTRE_KEY"
codex --profile basktre`
      }
    ],
    sections: [
      {
        heading: "Why a profile file?",
        answer:
          "Since Codex CLI 0.134, `--profile basktre` loads `~/.codex/config.toml` and then `~/.codex/basktre.config.toml` on top. `[profiles.basktre]` tables inside `config.toml` are no longer read. Putting the provider straight into `config.toml` also works, but it replaces your default provider for every Codex session."
      },
      {
        heading: "Why turn off apps?",
        answer:
          "If you sign in to Codex with ChatGPT, it sends your ChatGPT connector tools with every request, even to a custom provider. Basktre accepts at most 128 tools per request, and connectors can add hundreds, so every request fails with HTTP 400 \"at most 128 tools are supported\". `apps = false` stops Codex sending them."
      },
      {
        heading: "Why does Codex CLI use the Responses API?",
        answer:
          "Codex CLI talks to OpenAI's Responses API, so the provider uses `wire_api = \"responses\"`. Basktre serves `POST /v1/responses` as a streaming-only, stateless endpoint. It rejects `store: true`, `previous_response_id` and `item_reference` with HTTP 400. Codex sends none of them with this configuration, including when you resume a session."
      },
      {
        heading: "How does web search work in Codex CLI?",
        answer:
          "By default, Codex CLI asks for cached web search. Claude and DeepSeek models can only search the live web, so Basktre leaves the cached search out for them and they cannot search. Set `web_search = \"live\"` to turn search on for Claude models and `deepseek-v4-flash`. `deepseek-v4-pro` has no web search: with live search on, every turn returns HTTP 400, so use `-c web_search=\"disabled\"` with it."
      },
      {
        heading: "Which Codex tools work through Basktre?",
        answer:
          "Shell commands, `apply_patch` and other function and custom tools work on GPT, Claude and DeepSeek models. A custom tool's grammar is added to its description rather than enforced, so check what your tool receives. Tool types Basktre does not support, such as `local_shell`, return HTTP 400 with the type named in the error."
      },
      {
        heading: "Why does Codex warn about model metadata?",
        answer:
          "Codex prints \"Model metadata for `<model>` not found\" for models outside its built-in list. The warning is harmless. Its `/model` picker may list models Basktre does not serve, so choose the model with `model` in the profile or `-m` on the command line."
      },
      BYOK_SECTION("OpenAI")
    ],
    faqs: [
      LOGGING_FAQ,
      {
        question: "Can Codex CLI use Claude models through Basktre?",
        answer:
          "Yes. Set `model` in the profile to a Claude tag such as `claude-sonnet-4-6`, or run `codex --profile basktre -m claude-sonnet-4-6`. Basktre translates the Responses request for Anthropic, and tool calls work. Turn on `web_search = \"live\"` if you want the model to search the web."
      },
      {
        question: "Why do failed requests take a while?",
        answer:
          "Codex retries a failed request several times by default, including errors that cannot succeed on retry, such as a wrong key or a low balance. Set `request_max_retries` and `stream_max_retries` in the provider block to retry less; `0` turns retries off, so a failed request fails at once."
      }
    ],
    updated: "2026-12-21",
    tested: "December 2026"
  },
  {
    slug: "opencode",
    name: "OpenCode",
    title: "Use OpenCode with Basktre",
    metaTitle: "OpenCode Setup for GPT, Claude & DeepSeek",
    description:
      "Add Basktre to opencode.json as an OpenAI-compatible provider, or use the Anthropic provider for native Claude prompt caching.",
    intro:
      "Add Basktre to `opencode.json` as a provider using `@ai-sdk/openai-compatible` with `baseURL` set to `https://api.basktre.in/v1`. OpenCode then streams GPT, Claude and DeepSeek models through one key. For native Claude prompt caching, use OpenCode's Anthropic provider instead.",
    endpoint: "/v1/chat/completions",
    baseUrl: "https://api.basktre.in/v1",
    steps: [
      KEY_STEP,
      {
        name: "Add the provider to opencode.json",
        text: "Use the project's `opencode.json` or `~/.config/opencode/opencode.json`. The three models are examples: OpenCode only offers the models listed here, so add each tag you want as a key under `models`. `GET https://api.basktre.in/v1/models` with your key lists the tags your workspace can use.",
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
        "claude-sonnet-4-6": { "name": "Claude Sonnet 4.6", "limit": { "context": 200000, "output": 8000 } },
        "gpt-5.2": { "name": "GPT-5.2", "limit": { "context": 200000, "output": 8000 } },
        "deepseek-v4-flash": { "name": "DeepSeek V4 Flash", "limit": { "context": 200000, "output": 8000 } }
      }
    }
  }
}`
      },
      {
        name: "Export the key and start OpenCode",
        text: "OpenCode reads the key through `{env:BASKTRE_API_KEY}`. Its background service only sees variables that were set when it started, so restart it after setting the key. In PowerShell, use `$env:BASKTRE_API_KEY=\"sk-YOUR_BASKTRE_KEY\"`.",
        code: `export BASKTRE_API_KEY="sk-YOUR_BASKTRE_KEY"
opencode service restart
opencode`
      }
    ],
    sections: [
      {
        heading: "Should I use the OpenAI-compatible or the Anthropic provider?",
        answer:
          "The OpenAI-compatible provider covers every model with one config and is the simplest start. For Claude-heavy work, configure OpenCode's `anthropic` provider with base URL `https://api.basktre.in/v1` to keep Anthropic's native prompt caching. Unlike Claude Code, OpenCode's Anthropic provider needs the `/v1` on the end. Set an output limit, or OpenCode asks for 128,000 output tokens, which a small balance cannot cover.",
        code: `{
  "$schema": "https://opencode.ai/config.json",
  "small_model": "anthropic/claude-haiku-4-5",
  "provider": {
    "anthropic": {
      "options": { "baseURL": "https://api.basktre.in/v1", "apiKey": "{env:BASKTRE_API_KEY}" },
      "models": { "claude-sonnet-4-6": { "limit": { "context": 200000, "output": 8000 } } }
    }
  }
}`
      },
      {
        heading: "Does model auto work in OpenCode?",
        answer:
          "In managed workspaces you can add `auto` to the models list and Basktre picks a cost-effective model per conversation. It can pick a small model, so name a model yourself for changes across several files. BYOK workspaces cannot use `auto`; list the catalog tags you want instead."
      },
      BYOK_SECTION("OpenAI, Anthropic or DeepSeek")
    ],
    faqs: [LOGGING_FAQ],
    updated: "2026-12-21",
    tested: "December 2026"
  },
  {
    slug: "aider",
    name: "Aider",
    title: "Use Aider with Basktre",
    metaTitle: "Aider with an OpenAI-Compatible API Base",
    description:
      "Run Aider through Basktre with OPENAI_API_BASE and an openai/ model prefix. Covers streaming, --no-auto-commits and reasoning effort.",
    intro:
      "Set `OPENAI_API_BASE` to `https://api.basktre.in/v1`, use a Basktre key as `OPENAI_API_KEY`, and run Aider with a catalog tag prefixed by `openai/`, for example `openai/claude-sonnet-4-6`. Add `--no-auto-commits` and keep streaming on.",
    endpoint: "/v1/chat/completions",
    baseUrl: "https://api.basktre.in/v1",
    steps: [
      KEY_STEP,
      {
        name: "Point Aider at Basktre and start it",
        text: "The `openai/` prefix tells Aider to send OpenAI Chat Completions requests to the base URL. In PowerShell, set each variable as `$env:NAME=\"value\"`.",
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
    updated: "2026-12-21",
    tested: "December 2026"
  },
  {
    slug: "cline-cli",
    name: "Cline CLI",
    title: "Use the Cline CLI with Basktre",
    metaTitle: "Cline CLI with an OpenAI-Compatible Base URL",
    description:
      "Connect the Cline command line to Basktre with the OpenAI Compatible provider and base URL https://api.basktre.in/v1.",
    intro:
      "In the Cline command line, run `cline auth`, choose the OpenAI Compatible provider, and enter `https://api.basktre.in/v1` as the base URL, a Basktre key, and a catalog model ID. Cline then streams GPT, Claude or DeepSeek models through Basktre.",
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
    updated: "2026-12-21",
    tested: "December 2026"
  },
  {
    slug: "deepseek-harness",
    name: "DeepSeek Harness",
    title: "Use DeepSeek Harness with Basktre",
    metaTitle: "DeepSeek Harness Custom Model API Setup",
    description:
      "Add Basktre to the DeepSeek Harness desktop app as a Custom model API, load the model list from Basktre, and use DeepSeek, Claude or GPT models.",
    intro:
      "In DeepSeek Harness, add a model provider of type Custom model API with the OpenAI Chat Completions protocol, base URL `https://api.basktre.in/v1` and a Basktre key. Fetch available models loads Basktre's model list, so you do not type model names.",
    endpoint: "/v1/chat/completions",
    baseUrl: "https://api.basktre.in/v1",
    steps: [
      KEY_STEP,
      {
        name: "Add Basktre as a custom model API",
        text: "Open Settings → Models → Add model provider, then the Custom model API tab. Set Provider ID to `basktre`, Display name to `Basktre`, API protocol to OpenAI Chat Completions, Base URL to `https://api.basktre.in/v1`, and paste your Basktre key."
      },
      {
        name: "Load the models",
        text: "Click Fetch available models. DeepSeek Harness reads `GET /v1/models` with your key. Tick the models you want, click Update list, then Create provider."
      },
      {
        name: "Set an output limit per model",
        text: "Under Customized settings → Model options, set Max output tokens for each model, for example 16K to 32K. Without it, DeepSeek Harness asks for 128K output tokens, and Basktre holds the cost of that limit before each request, which can return HTTP 402 on a small balance."
      },
      {
        name: "Pick a Basktre model",
        text: "Choose a Basktre model in the composer's model picker and start a task."
      }
    ],
    sections: [
      {
        heading: "Can I use the Anthropic Messages protocol instead?",
        answer:
          "Yes. Choose Anthropic Messages as the API protocol and set the base URL to `https://api.basktre.in`, without `/v1`. Both protocols passed our tests, including tool calls. OpenAI Chat Completions is the simpler default because the base URL matches Basktre's other OpenAI-compatible setups."
      },
      {
        heading: "Can I point the built-in DeepSeek provider at Basktre?",
        answer:
          "No. The built-in DeepSeek card asks for thinking without a token budget, which Basktre rejects with HTTP 400, and it uses model IDs such as `deepseek-flash` that are not in Basktre's catalog. It also attaches your session log to each request. Use Custom model API instead."
      },
      {
        heading: "Do tools and reasoning work?",
        answer:
          "Yes. DeepSeek Harness always streams, which Basktre requires. In our tests, file read and write tools ran over several steps, and DeepSeek reasoning sent back on later turns was accepted. Any catalog model you fetched works, including `deepseek-v4-flash`, `deepseek-v4-pro`, `claude-sonnet-4-6` and `gpt-5.2`."
      },
      BYOK_SECTION("DeepSeek, OpenAI or Anthropic")
    ],
    faqs: [LOGGING_FAQ],
    updated: "2026-12-21",
    tested: "December 2026"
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
