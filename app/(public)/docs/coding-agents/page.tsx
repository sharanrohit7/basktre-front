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
      intro="Settings for Claude Code, Codex CLI, OpenCode, Roo Code, Aider, and Cline against Basktre's OpenAI Chat Completions, OpenAI Responses, and Anthropic Messages endpoints."
    >
      <p>
        In December 2026 we ran Claude Code, Codex CLI, OpenCode, Aider, and the Cline command line on real code changes through Basktre. We have not tested the Cline and Roo Code editor extensions, so tell us if a setting does not work for you.
      </p>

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
            <td>Function, custom, namespace, and web search tools. Claude and DeepSeek models need live web search.</td>
          </tr>
          <tr>
            <td><strong>OpenCode</strong></td>
            <td><code className="font-mono text-[13px]">https://api.basktre.in/v1</code></td>
            <td><code className="font-mono text-[13px]">/v1/chat/completions</code></td>
            <td>Use OpenAI-compatible provider with streaming enabled, or the Anthropic provider, also with <code className="font-mono text-[13px]">/v1</code>.</td>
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
            <td>Keep streaming enabled (never pass <code className="font-mono text-[13px]">--no-stream</code>), and pass <code className="font-mono text-[13px]">--no-auto-commits</code>.</td>
          </tr>
          <tr>
            <td><strong>Cline</strong></td>
            <td><code className="font-mono text-[13px]">https://api.basktre.in/v1</code></td>
            <td><code className="font-mono text-[13px]">/v1/chat/completions</code></td>
            <td>Pick &quot;OpenAI Compatible&quot; (or, in the extension, Anthropic with <code className="font-mono text-[13px]">https://api.basktre.in</code>).</td>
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
        Set <code className="font-mono text-[13px]">ANTHROPIC_DEFAULT_HAIKU_MODEL=&quot;claude-haiku-4-5&quot;</code> to choose the model for background tasks. Basktre also translates Messages requests for OpenAI and DeepSeek tags, but Anthropic does not support running Claude Code on non-Claude models.
      </p>
      <p>
        The first request of a session is the most expensive one. Claude Code sends a system prompt of about 27,000 tokens, which is written to the prompt cache and then read back at a lower price.
      </p>

      <h2>Codex CLI</h2>
      <p>
        Codex CLI targets OpenAI&apos;s Responses API (<code className="font-mono text-[13px]">POST /v1/responses</code>). Because Basktre is no-logging and stateless, <code className="font-mono text-[13px]">store: true</code>,{" "}
        <code className="font-mono text-[13px]">previous_response_id</code>, and{" "}
        <code className="font-mono text-[13px]">item_reference</code> items are rejected with HTTP <code className="font-mono text-[13px]">400</code>, and <code className="font-mono text-[13px]">stream: true</code> is required. Configure Codex CLI with a custom provider in{" "}
        <code className="font-mono text-[13px]">~/.codex/config.toml</code>:
      </p>
      <pre>{`model = "gpt-5.2"
model_provider = "basktre"
# web_search = "live"   # add this for web search on Claude and DeepSeek models

[model_providers.basktre]
name = "Basktre"
base_url = "https://api.basktre.in/v1"
env_key = "BASKTRE_API_KEY"
wire_api = "responses"`}</pre>
      <pre>{`export BASKTRE_API_KEY="sk-YOUR_BASKTRE_KEY"
codex`}</pre>
      <p>
        Codex CLI searches the web from a cache by default. Claude and DeepSeek models can only search the live web, so Basktre leaves that tool out for them and the model cannot search. Set <code className="font-mono text-[13px]">web_search = &quot;live&quot;</code> to turn search on. <code className="font-mono text-[13px]">deepseek-v4-pro</code> has no web search.
      </p>
      <p>
        Custom tools work on every model. A custom tool&apos;s grammar is added to its description and is not enforced, so check the input your tool receives. Tool types that Basktre does not support, such as <code className="font-mono text-[13px]">local_shell</code> and <code className="font-mono text-[13px]">image_generation</code>, return a <code className="font-mono text-[13px]">400</code> that names the type.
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
        "gpt-5.2": { "name": "GPT-5.2" },
        "deepseek-v4-flash": { "name": "DeepSeek V4 Flash" }
      }
    }
  }
}`}</pre>
      <pre>{`export BASKTRE_API_KEY="sk-YOUR_BASKTRE_KEY"
opencode`}</pre>
      <p>
        For native Claude prompt caching, configure OpenCode&apos;s <code className="font-mono text-[13px]">anthropic</code> provider with the base URL <code className="font-mono text-[13px]">https://api.basktre.in/v1</code>. Unlike Claude Code, it needs <code className="font-mono text-[13px]">/v1</code>. Also set <code className="font-mono text-[13px]">small_model</code> to <code className="font-mono text-[13px]">anthropic/claude-haiku-4-5</code>, because OpenCode&apos;s default small model may not be in our catalog.
      </p>
      <p>
        <code className="font-mono text-[13px]">auto</code> can choose a small model. For changes across several files, name a model yourself.
      </p>

      <h2>Roo Code</h2>
      <p>In the Roo Code VS Code extension settings:</p>
      <ol>
        <li>Set <strong>API Provider</strong> to <code className="font-mono text-[13px]">OpenAI Compatible</code>.</li>
        <li>Set <strong>Base URL</strong> to <code className="font-mono text-[13px]">https://api.basktre.in/v1</code>.</li>
        <li>Paste your Basktre workspace key (<code className="font-mono text-[13px]">sk-...</code>) into <strong>API Key</strong>.</li>
        <li>Set <strong>Model ID</strong> to an active Basktre model tag (for example <code className="font-mono text-[13px]">claude-sonnet-4-6</code>, <code className="font-mono text-[13px]">gpt-5.2</code>, <code className="font-mono text-[13px]">deepseek-v4-flash</code>, or <code className="font-mono text-[13px]">auto</code> for managed workspaces).</li>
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

aider --model openai/claude-sonnet-4-6 --no-auto-commits`}</pre>
      <p>
        Important: Aider streams Chat Completions by default. Do not pass <code className="font-mono text-[13px]">--no-stream</code> because Basktre rejects non-streaming inference requests with HTTP <code className="font-mono text-[13px]">400</code>. Aider asks for its commit messages without streaming, so automatic commits get no message: <code className="font-mono text-[13px]">--no-auto-commits</code> turns them off. Set{" "}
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
        For Claude models where you want native Anthropic <code className="font-mono text-[13px]">cache_control</code> breakpoints, you may also select <strong>Anthropic</strong> in the extension with custom base URL <code className="font-mono text-[13px]">https://api.basktre.in</code>. The Cline command line accepts a custom URL only for OpenAI Compatible. Note that Anthropic and DeepSeek models reject{" "}
        <code className="font-mono text-[13px]">response_format.type: &quot;json_schema&quot;</code> with <code className="font-mono text-[13px]">400</code>.
      </p>
    </DocPageLayout>
  );
}
