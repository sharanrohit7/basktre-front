"use client";

import { useState } from "react";
import Link from "next/link";
import { useTabKeys } from "@/hooks/useTabKeys";

type Variant = { id: string; label: string; note: string; code: string; href?: string };
type Sample = { id: string; label: string; variants: Variant[] };

const samples: Sample[] = [
  {
    id: "claude-code",
    label: "Claude Code",
    variants: [
      {
        id: "claude-code",
        label: "Claude Code",
        href: "/guides/claude-code",
        note: "No /v1 on the base URL, and always set ANTHROPIC_MODEL.",
        code: `export ANTHROPIC_BASE_URL="https://api.basktre.in"
export ANTHROPIC_API_KEY="sk-YOUR_BASKTRE_KEY"
export ANTHROPIC_MODEL="claude-sonnet-4-6"
export CLAUDE_CODE_MAX_OUTPUT_TOKENS="8000"

claude`
      }
    ]
  },
  {
    id: "agents",
    label: "Codex CLI / OpenCode / Aider",
    variants: [
      {
        id: "codex",
        label: "Codex CLI",
        href: "/guides/codex-cli",
        note: "~/.codex/basktre.config.toml, then run codex --profile basktre.",
        code: `model = "gpt-5.2"
model_provider = "basktre"

[model_providers.basktre]
name = "Basktre"
base_url = "https://api.basktre.in/v1"
env_key = "BASKTRE_API_KEY"
wire_api = "responses"

[features]
apps = false   # if you sign in to Codex with ChatGPT`
      },
      {
        id: "opencode",
        label: "OpenCode",
        href: "/guides/opencode",
        note: "opencode.json, using the OpenAI-compatible AI SDK provider.",
        code: `{
  "provider": {
    "basktre": {
      "npm": "@ai-sdk/openai-compatible",
      "options": {
        "baseURL": "https://api.basktre.in/v1",
        "apiKey": "{env:BASKTRE_API_KEY}"
      },
      "models": { "claude-sonnet-4-6": {}, "deepseek-v4-flash": {} }
    }
  }
}`
      },
      {
        id: "aider",
        label: "Aider",
        href: "/guides/aider",
        note: "Keep streaming on and turn off auto-commits.",
        code: `export OPENAI_API_BASE="https://api.basktre.in/v1"
export OPENAI_API_KEY="sk-YOUR_BASKTRE_KEY"

aider --model openai/claude-sonnet-4-6 --no-auto-commits`
      }
    ]
  },
  {
    id: "openai",
    label: "OpenAI SDK",
    variants: [
      {
        id: "openai",
        label: "OpenAI SDK",
        note: "Base URL https://api.basktre.in/v1. Every call must stream.",
        code: `from openai import OpenAI

client = OpenAI(
    base_url="https://api.basktre.in/v1",
    api_key="sk-YOUR_BASKTRE_KEY",
)

stream = client.chat.completions.create(
    model="gpt-5.2",
    messages=[{"role": "user", "content": "Write a test for parse_date"}],
    stream=True,  # required: Basktre is streaming-only
)
for chunk in stream:
    if chunk.choices:
        print(chunk.choices[0].delta.content or "", end="")`
      }
    ]
  },
  {
    id: "anthropic",
    label: "Anthropic SDK",
    variants: [
      {
        id: "anthropic",
        label: "Anthropic SDK",
        note: "Base URL https://api.basktre.in, no /v1. Every call must stream.",
        code: `import anthropic

client = anthropic.Anthropic(
    base_url="https://api.basktre.in",
    api_key="sk-YOUR_BASKTRE_KEY",
)

stream = client.messages.create(
    model="claude-sonnet-4-6",
    max_tokens=1024,
    messages=[{"role": "user", "content": "Write a test for parse_date"}],
    stream=True,  # required: Basktre is streaming-only
)
for event in stream:
    if event.type == "content_block_delta" and event.delta.type == "text_delta":
        print(event.delta.text, end="")`
      }
    ]
  }
];

const points = [
  <>OpenAI-compatible at <code className="font-mono text-[13px] text-[var(--text)]">https://api.basktre.in/v1</code></>,
  <>Anthropic-compatible at <code className="font-mono text-[13px] text-[var(--text)]">https://api.basktre.in</code></>,
  <>Every call streams. Send <code className="font-mono text-[13px] text-[var(--text)]">stream: true</code>; non-streaming requests get a 400.</>,
  <>Tool calling, structured output, reasoning, web search and prompt caching, on the models that offer them</>
];

export default function CodeSwitch() {
  const [active, setActive] = useState(samples[0].id);
  const [variantBy, setVariantBy] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);
  const onKeyDown = useTabKeys(samples.map((s) => s.id), active, setActive, "qs-tab-");

  async function copy(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section id="quickstart" aria-labelledby="quickstart-heading" className="border-y border-[var(--border)] bg-[var(--surface-sunken)]">
      <div className="mx-auto grid max-w-[1120px] gap-12 px-6 py-20 lg:grid-cols-[0.8fr_1.2fr] lg:px-12 lg:py-24">
        <div>
          <h2 id="quickstart-heading" className="font-display text-[clamp(30px,3.6vw,42px)] leading-[1.08]">
            Change the base URL. Keep streaming.
          </h2>
          <p className="mt-4 max-w-[42ch] text-[17px] leading-[1.65] text-[var(--text-2)]">
            Point your agent or SDK at Basktre, paste a key, and pick a model. We ran each agent below on real code
            changes in December 2026.
          </p>
          <ul className="mt-6 space-y-2.5 text-[15px] leading-[1.55] text-[var(--text-2)]">
            {points.map((p, i) => (
              <li key={i} className="flex gap-2.5">
                <span aria-hidden="true" className="mt-[9px] h-1.5 w-1.5 flex-shrink-0 rounded-full bg-[var(--accent)]" />
                <span className="min-w-0 [overflow-wrap:anywhere]">{p}</span>
              </li>
            ))}
          </ul>
          <Link href="/guides" className="mt-6 inline-block py-1 text-[15px] font-medium text-[var(--accent)] underline-offset-4 hover:underline">
            All coding agent guides →
          </Link>
        </div>

        <div className="min-w-0 overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--ink)]">
          <div role="tablist" aria-label="Quickstart" onKeyDown={onKeyDown} className="flex overflow-x-auto border-b border-white/10 px-2">
            {samples.map((s) => (
              <button
                key={s.id}
                id={`qs-tab-${s.id}`}
                type="button"
                role="tab"
                aria-selected={s.id === active}
                aria-controls={`qs-panel-${s.id}`}
                tabIndex={s.id === active ? 0 : -1}
                onClick={() => setActive(s.id)}
                className={`whitespace-nowrap border-b-2 px-3 py-3 text-[14px] transition-colors ${
                  s.id === active ? "border-white text-white" : "border-transparent text-white/60 hover:text-white/85"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          {samples.map((s) => {
            const variant = s.variants.find((v) => v.id === variantBy[s.id]) ?? s.variants[0];
            return (
              <div key={s.id} id={`qs-panel-${s.id}`} role="tabpanel" aria-labelledby={`qs-tab-${s.id}`} hidden={s.id !== active}>
                <div className="flex items-center justify-between gap-3 px-4 pt-3">
                  {s.variants.length > 1 ? (
                    <div role="group" aria-label="Agent" className="flex flex-wrap gap-1.5">
                      {s.variants.map((v) => (
                        <button
                          key={v.id}
                          type="button"
                          aria-pressed={v.id === variant.id}
                          onClick={() => setVariantBy((m) => ({ ...m, [s.id]: v.id }))}
                          className={`rounded-full px-3 py-1.5 text-[13px] transition-colors ${
                            v.id === variant.id ? "bg-white text-[var(--ink)]" : "bg-white/10 text-white/75 hover:bg-white/15"
                          }`}
                        >
                          {v.label}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <span />
                  )}
                  <button
                    type="button"
                    onClick={() => copy(variant.code)}
                    className="rounded-md px-2.5 py-1.5 text-[13px] text-white/70 hover:bg-white/10 hover:text-white"
                    aria-label={copied ? "Copied" : `Copy ${variant.label} snippet`}
                  >
                    {copied ? "Copied" : "Copy"}
                  </button>
                </div>
                <pre className="min-h-[300px] overflow-x-auto px-5 py-4 font-mono text-[13px] leading-[1.75] text-white/85" tabIndex={0}>
                  {variant.code}
                </pre>
                <p className="flex flex-wrap justify-between gap-2 border-t border-white/10 px-5 py-3 text-[13px] text-white/65">
                  <span>{variant.note}</span>
                  {variant.href && (
                    <Link href={variant.href} className="text-white underline-offset-4 hover:underline">
                      Full {variant.label} guide →
                    </Link>
                  )}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
