import type { Metadata } from "next";
import Link from "next/link";
import { DocPageLayout } from "@/components/docs/DocPageLayout";

export const metadata: Metadata = {
  title: "Coding Agents Setup — Basktre API Docs",
  description:
    "Configure Claude Code, Codex CLI, OpenCode, Roo Code, Aider, and Cline to route through Basktre.",
  alternates: { canonical: "/docs/coding-agents" }
};

export default function CodingAgentsPage() {
  return (
    <DocPageLayout
      path="/docs/coding-agents"
      title="Coding agents"
      intro="Verified settings for Claude Code, Codex CLI, OpenCode, Roo Code, Aider, and Cline against Basktre's OpenAI Chat Completions, OpenAI Responses, and Anthropic Messages endpoints."
    >
      <h2>Summary table</h2>
      <table>
        <thead>
          <tr>
            <th>Client</th>
            <th>Base URL</th>
            <th>Endpoint used</th>
            <th>Key notes</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Claude Code</strong></td>
            <td><code className="font-mono text-[13px]">https://api.basktre.in</code></td>
            <td><code className="font-mono text-[13px]">/v1/messages</code>, <code className="font-mono text-[13px]">/v1/messages/count_tokens</code></td>
            <td>Sends <code className="font-mono text-[13px]">x-api-key</code> and required <code className="font-mono text-[13px]">anthropic-version</code>. Supports prompt/tool caching.</td>
          </tr>
          <tr>
            <td><strong>Codex CLI</strong></td>
            <td><code className="font-mono text-[13px]">https://api.basktre.in/v1</code></td>
            <td><code className="font-mono text-[13px]">/v1/responses</code></td>
            <td>Requires <code className="font-mono text-[13px]">stream: true</code>; reject list applies to <code className="font-mono text-[13px]">store: true</code>, <code className="font-mono text-[13px]">previous_response_id</code>, and <code className="font-mono text-[13px]">item_reference</code>.</td>
          </tr>
          <tr>
            <td><strong>OpenCode</strong></td>
            <td><code className="font-mono text-[13px]">https://api.basktre.in/v1</code></td>
            <td><code className="font-mono text-[13px]">/v1/chat/completions</code></td>
            <td>Use OpenAI-compatible provider with streaming enabled, or Anthropic URL <code className="font-mono text-[13px]">https://api.basktre.in</code>.</td>
          </tr>
          <tr>
            <td><strong>Roo Code</strong></td>
            <td><code className="font-mono text-[13px]">https://api.basktre.in/v1</code></td>
            <td><code className="font-mono text-[13px]">/v1/chat/completions</code></td>
            <td>Pick &quot;OpenAI Compatible&quot;; set Model ID to an active Basktre catalog tag or <code className="font-mono text-[13px]">auto</code>.</td>
          </tr>
          <tr>
            <td><strong>Aider</strong></td>
            <td><code className="font-mono text-[13px]">https://api.basktre.in/v1</code></td>
            <td><code className="font-mono text-[13px]">/v1/chat/completions</code></td>
            <td>Keep streaming enabled (never pass <code className="font-mono text-[13px]">--no-stream</code>).</td>
          </tr>
          <tr>
            <td><strong>Cline</strong></td>
            <td><code className="font-mono text-[13px]">https://api.basktre.in/v1</code></td>
            <td><code className="font-mono text-[13px]">/v1/chat/completions</code></td>
            <td>Pick &quot;OpenAI Compatible&quot; (or Anthropic with <code className="font-mono text-[13px]">https://api.basktre.in</code>).</td>
          </tr>
        </tbody>
      </table>

      <h2>Claude Code</h2>
      <p>
        Claude Code uses Anthropic&apos;s Messages and Token Counting APIs directly. Basktre serves{" "}
        <code className="font-mono text-[13px]">POST /v1/messages</code> and{" "}
        <code className="font-mono text-[13px]">POST /v1/messages/count_tokens</code>, forwards{" "}
        <code className="font-mono text-[13px]">cache_control</code> breakpoints on message blocks and tool definitions, and accepts{" "}
        <code className="font-mono text-[13px]">x-api-key</code> alongside <code className="font-mono text-[13px]">anthropic-version: 2023-06-01</code>.
      </p>
      <pre>{`export ANTHROPIC_BASE_URL="https://api.basktre.in"
export ANTHROPIC_API_KEY="sk-YOUR_BASKTRE_KEY"
export ANTHROPIC_MODEL="claude-sonnet-4-6"

claude`}</pre>
      <p>
        You can also pin <code className="font-mono text-[13px]">ANTHROPIC_SMALL_FAST_MODEL=&quot;claude-haiku-4-5&quot;</code> or set any active catalog model tag (including DeepSeek or OpenAI tags) because Basktre translates Anthropic Messages requests to the target model&apos;s provider.
      </p>

      <h2>Codex CLI</h2>
      <p>
        Codex CLI targets OpenAI&apos;s Responses API (<code className="font-mono text-[13px]">POST /v1/responses</code>). Because Basktre is no-logging and stateless, <code className="font-mono text-[13px]">store: true</code>,{" "}
        <code className="font-mono text-[13px]">previous_response_id</code>, and{" "}
        <code className="font-mono text-[13px]">item_reference</code> items are rejected with HTTP <code className="font-mono text-[13px]">400</code>, and <code className="font-mono text-[13px]">stream: true</code> is required. Configure Codex CLI with a custom provider in{" "}
        <code className="font-mono text-[13px]">~/.codex/config.toml</code>:
      </p>
      <pre>{`model = "gpt-5"
model_provider = "basktre"

[model_providers.basktre]
name = "Basktre"
base_url = "https://api.basktre.in/v1"
env_key = "BASKTRE_API_KEY"
wire_api = "responses"`}</pre>
      <pre>{`export BASKTRE_API_KEY="sk-YOUR_BASKTRE_KEY"
codex`}</pre>
      <p>
        Note: Codex CLI requests that omit <code className="font-mono text-[13px]">strict</code> on custom function tools default cleanly to <code className="font-mono text-[13px]">strict: false</code>. Ensure Codex CLI sends full conversation items in <code className="font-mono text-[13px]">input</code> rather than server-stored response references.
      </p>

      <h2>OpenCode</h2>
      <p>
        Configure Basktre in <code className="font-mono text-[13px]">opencode.json</code> (or{" "}
        <code className="font-mono text-[13px]">~/.config/opencode/opencode.json</code>) using the OpenAI-compatible AI SDK provider:
      </p>
      <pre>{`{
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
        "auto": { "name": "Basktre Auto" },
        "claude-sonnet-4-6": { "name": "Claude Sonnet 4.6" },
        "gpt-5": { "name": "GPT-5" },
        "deepseek-v4-flash": { "name": "DeepSeek V4 Flash" }
      }
    }
  }
}`}</pre>
      <pre>{`export BASKTRE_API_KEY="sk-YOUR_BASKTRE_KEY"
opencode`}</pre>

      <h2>Roo Code</h2>
      <p>In the Roo Code VS Code extension settings:</p>
      <ol>
        <li>Set <strong>API Provider</strong> to <code className="font-mono text-[13px]">OpenAI Compatible</code>.</li>
        <li>Set <strong>Base URL</strong> to <code className="font-mono text-[13px]">https://api.basktre.in/v1</code>.</li>
        <li>Paste your Basktre workspace key (<code className="font-mono text-[13px]">sk-...</code>) into <strong>API Key</strong>.</li>
        <li>Set <strong>Model ID</strong> to an active Basktre model tag (for example <code className="font-mono text-[13px]">claude-sonnet-4-6</code>, <code className="font-mono text-[13px]">gpt-5</code>, <code className="font-mono text-[13px]">deepseek-v4-flash</code>, or <code className="font-mono text-[13px]">auto</code> for managed workspaces).</li>
        <li>Keep streaming enabled. Do not check custom non-streaming modes.</li>
      </ol>
      <p>
        If you use Anthropic-format prompt caching in Roo Code, you can alternatively select <strong>Anthropic</strong> and enable custom base URL with <code className="font-mono text-[13px]">https://api.basktre.in</code> (without <code className="font-mono text-[13px]">/v1</code>).
      </p>

      <h2>Aider</h2>
      <p>
        Point Aider at Basktre&apos;s OpenAI-compatible endpoint and pass a catalog model tag prefixed with <code className="font-mono text-[13px]">openai/</code> so Aider sends OpenAI Chat Completions requests to Basktre:
      </p>
      <pre>{`export OPENAI_API_BASE="https://api.basktre.in/v1"
export OPENAI_API_KEY="sk-YOUR_BASKTRE_KEY"

aider --model openai/claude-sonnet-4-6`}</pre>
      <p>
        Important: Aider streams Chat Completions by default. Do not pass <code className="font-mono text-[13px]">--no-stream</code> because Basktre rejects non-streaming inference requests with HTTP <code className="font-mono text-[13px]">400</code>. Set{" "}
        <code className="font-mono text-[13px]">--reasoning-effort</code> only with models whose <Link href="/docs#model-catalog">Model Catalog</Link> entry supports reasoning.
      </p>

      <h2>Cline</h2>
      <p>In the Cline VS Code extension settings:</p>
      <ol>
        <li>Open Cline Settings and choose <strong>API Provider</strong>: <code className="font-mono text-[13px]">OpenAI Compatible</code>.</li>
        <li>Set <strong>Base URL</strong> to <code className="font-mono text-[13px]">https://api.basktre.in/v1</code>.</li>
        <li>Enter your Basktre workspace key (<code className="font-mono text-[13px]">sk-...</code>) as the <strong>API Key</strong>.</li>
        <li>Set <strong>Model ID</strong> to a catalog tag such as <code className="font-mono text-[13px]">claude-sonnet-4-6</code>, <code className="font-mono text-[13px]">gpt-4o</code>, or <code className="font-mono text-[13px]">auto</code>.</li>
      </ol>
      <p>
        For Claude models where you want native Anthropic <code className="font-mono text-[13px]">cache_control</code> breakpoints, you may also select <strong>Anthropic</strong> with custom base URL <code className="font-mono text-[13px]">https://api.basktre.in</code>. Note that Anthropic and DeepSeek models reject{" "}
        <code className="font-mono text-[13px]">response_format.type: &quot;json_schema&quot;</code> with <code className="font-mono text-[13px]">400</code>.
      </p>
    </DocPageLayout>
  );
}
