import type { Metadata } from "next";
import Link from "next/link";
import { DocPageLayout } from "@/components/docs/DocPageLayout";
import GetKeyButton from "@/components/auth/GetKeyButton";

export const metadata: Metadata = {
  title: "Quickstart — API Docs",
  description:
    "Create a Basktre workspace API key and send your first streaming request using OpenAI Chat Completions, OpenAI Responses, Anthropic Messages, or Basktre's native API.",
  alternates: { canonical: "/docs/quickstart" }
};

export default function QuickstartPage() {
  return (
    <DocPageLayout
      path="/docs/quickstart"
      title="Quickstart"
      intro="Get a Basktre workspace key and make your first streaming request through the OpenAI-compatible, Anthropic-compatible, Responses, or native API."
    >
      <h2>1. Create a workspace API key</h2>
      <ol>
        <li>
          <GetKeyButton mode="signin" variant="ghost" label="Sign in" className="!inline !h-auto !p-0 !text-[length:inherit] !font-medium !text-[var(--accent)] underline underline-offset-4" /> and open{" "}
          <Link href="/dashboard/api-keys">Gateway Keys</Link> in your workspace dashboard.
        </li>
        <li>
          First-time accounts automatically start with a managed workspace and <strong>$1.00</strong> in starting credit (configurable by server policy). For <Link href="/docs/byok">BYOK workspaces</Link>, add your own provider keys under{" "}
          <Link href="/dashboard/provider-keys">Provider Keys</Link> first.
        </li>
        <li>
          Create an API key (<code className="font-mono text-[13px]">sk-...</code>) and store it in an environment variable such as{" "}
          <code className="font-mono text-[13px]">BASKTRE_API_KEY</code>. The raw secret is displayed once at creation.
        </li>
      </ol>

      <h2>2. Rules that apply to every request</h2>
      <ul>
        <li>
          <strong>Streaming is required:</strong> <code className="font-mono text-[13px]">POST /v1/chat/completions</code>,{" "}
          <code className="font-mono text-[13px]">POST /v1/responses</code>, and{" "}
          <code className="font-mono text-[13px]">POST /v1/messages</code> reject non-streaming calls (omitted or{" "}
          <code className="font-mono text-[13px]">&quot;stream&quot;: false</code>) with HTTP <code className="font-mono text-[13px]">400</code>.
        </li>
        <li>
          <strong><code className="font-mono text-[13px]">anthropic-version</code> is required on Anthropic routes:</strong> both{" "}
          <code className="font-mono text-[13px]">POST /v1/messages</code> and{" "}
          <code className="font-mono text-[13px]">POST /v1/messages/count_tokens</code> require{" "}
          <code className="font-mono text-[13px]">anthropic-version</code> to be{" "}
          <code className="font-mono text-[13px]">2023-06-01</code> or{" "}
          <code className="font-mono text-[13px]">2026-10-21</code>.
        </li>
        <li>
          <strong>16 MiB body cap:</strong> requests larger than 16,777,216 bytes return HTTP{" "}
          <code className="font-mono text-[13px]">413</code>.
        </li>
        <li>
          <strong>Model names:</strong> pass any active tag from{" "}
          <Link href="/llm-api-pricing">Models</Link>, <code className="font-mono text-[13px]">GET /v1/models</code>, or{" "}
          <code className="font-mono text-[13px]">GET /api/v1/models/catalog</code>, or pass{" "}
          <code className="font-mono text-[13px]">&quot;auto&quot;</code> (managed workspaces only) to pick a cost-aware eligible model and pin it to the conversation for 60 minutes.
        </li>
      </ul>

      <h2>3. Pick your SDK or curl</h2>

      <h3>OpenAI SDK — Chat Completions (/v1/chat/completions)</h3>
      <pre>{`from openai import OpenAI

client = OpenAI(
    base_url="https://api.basktre.in/v1",
    api_key="sk-YOUR_BASKTRE_KEY",
)

stream = client.chat.completions.create(
    model="auto",
    messages=[{"role": "user", "content": "Summarize how streaming billing holds work."}],
    max_completion_tokens=256,
    stream=True,
    stream_options={"include_usage": True},
)

for chunk in stream:
    delta = chunk.choices[0].delta.content if chunk.choices else None
    if delta:
        print(delta, end="", flush=True)`}</pre>

      <h3>OpenAI SDK — Responses API (/v1/responses)</h3>
      <pre>{`from openai import OpenAI

client = OpenAI(
    base_url="https://api.basktre.in/v1",
    api_key="sk-YOUR_BASKTRE_KEY",
)

# Stateless mode: keep store=False (or omit) and avoid previous_response_id.
stream = client.responses.create(
    model="gpt-5.2",
    instructions="Be concise.",
    input="Write a health check function in Go.",
    max_output_tokens=256,
    store=False,
    stream=True,
)

for event in stream:
    if event.type == "response.output_text.delta":
        print(event.delta, end="", flush=True)`}</pre>

      <h3>Anthropic SDK — Messages (/v1/messages)</h3>
      <pre>{`from anthropic import Anthropic

# Note: base_url has no /v1 suffix because the Anthropic SDK appends /v1/messages.
client = Anthropic(
    base_url="https://api.basktre.in",
    api_key="sk-YOUR_BASKTRE_KEY",
)

with client.messages.stream(
    model="claude-sonnet-4-6",
    max_tokens=256,
    messages=[{"role": "user", "content": "Hello from Anthropic SDK."}],
) as stream:
    for text in stream.text_stream:
        print(text, end="", flush=True)`}</pre>

      <h3>curl — Anthropic Messages with explicit headers</h3>
      <pre>{`curl --location --no-buffer 'https://api.basktre.in/v1/messages' \\
  --header 'x-api-key: sk-YOUR_BASKTRE_KEY' \\
  --header 'anthropic-version: 2023-06-01' \\
  --header 'Content-Type: application/json' \\
  --data '{
    "model": "claude-sonnet-4-6",
    "max_tokens": 256,
    "stream": true,
    "messages": [
      { "role": "user", "content": "Hello" }
    ]
  }'`}</pre>

      <h3>Native API (/api/v1/models/stream)</h3>
      <pre>{`curl --location --no-buffer 'https://api.basktre.in/api/v1/models/stream' \\
  --header 'api-key: sk-YOUR_BASKTRE_KEY' \\
  --header 'Content-Type: application/json' \\
  --data '{
    "model": "deepseek-v4-flash",
    "messages": [
      { "role": "user", "content": "Hello" }
    ],
    "max_tokens": 256
  }'`}</pre>

      <h2>Next steps</h2>
      <ul>
        <li>
          <Link href="/guides">Connect a coding agent</Link> (Claude Code, Codex CLI, OpenCode, Aider, Cline CLI, DeepSeek Harness).
        </li>
        <li>
          <Link href="/docs">Explore the full API reference</Link> including capabilities, token counting, and error codes.
        </li>
        <li>
          Understand <Link href="/docs/billing">wallet billing</Link>,{" "}
          <Link href="/docs/rate-limits">rate limits</Link>, and{" "}
          <Link href="/docs/fallback">model fallbacks</Link>.
        </li>
      </ul>
    </DocPageLayout>
  );
}
