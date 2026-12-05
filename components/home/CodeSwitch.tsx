"use client";

import { useState } from "react";

const samples = [
  {
    id: "openai",
    label: "OpenAI SDK",
    note: "Point the OpenAI SDK at https://api.basktre.in/v1.",
    code: `from openai import OpenAI

client = OpenAI(
    base_url="https://api.basktre.in/v1",
    api_key="YOUR_BASKTRE_KEY",
)

stream = client.chat.completions.create(
    model="auto",
    messages=[{"role": "user", "content": "Plan my trip"}],
    tools=tools,
    parallel_tool_calls=True,
    stream=True,
)`
  },
  {
    id: "anthropic",
    label: "Anthropic SDK",
    note: "Point the Anthropic SDK at https://api.basktre.in.",
    code: `import anthropic

client = anthropic.Anthropic(
    base_url="https://api.basktre.in",
    api_key="YOUR_BASKTRE_KEY",
)

with client.messages.stream(
    model="claude-sonnet-4-5",
    max_tokens=1024,
    messages=[{"role": "user", "content": "Plan my trip"}],
    tools=tools,
) as stream:
    for text in stream.text_stream:
        print(text, end="")`
  },
  {
    id: "curl",
    label: "curl",
    note: "Or call the endpoint directly.",
    code: `curl https://api.basktre.in/v1/chat/completions \\
  -H "Authorization: Bearer YOUR_BASKTRE_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "auto",
    "messages": [{"role": "user", "content": "Plan my trip"}],
    "stream": true
  }'`
  }
];

export default function CodeSwitch() {
  const [active, setActive] = useState(samples[0].id);
  const [copied, setCopied] = useState(false);
  const sample = samples.find((s) => s.id === active) ?? samples[0];

  async function copy() {
    try {
      await navigator.clipboard.writeText(sample.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <section className="border-y border-[var(--border)] bg-[var(--surface-sunken)]">
      <div className="mx-auto grid max-w-[1120px] gap-12 px-6 py-20 lg:grid-cols-[0.8fr_1.2fr] lg:px-12 lg:py-24">
        <div>
          <h2 className="font-display text-[clamp(30px,3.6vw,42px)] leading-[1.08]">Change the base URL. Keep your code.</h2>
          <p className="mt-4 max-w-[42ch] text-[17px] leading-[1.65] text-[var(--text-2)]">
            Basktre speaks both the OpenAI Chat Completions and Anthropic Messages formats, including tools, tool
            choice, structured output and reasoning settings. Your existing SDK and agent framework keep working.
          </p>
          <ul className="mt-6 space-y-2 text-[15px] text-[var(--text-2)]">
            <li>
              Use <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[13px] text-[var(--text)]">auto</code> or
              pin any model tag
            </li>
            <li>Send a session ID to keep auto routing on the same model for a whole conversation</li>
            <li>Responses stream as server-sent events</li>
          </ul>
        </div>

        <div className="overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--ink)]">
          <div className="flex items-center justify-between border-b border-white/10 px-3">
            <div role="tablist" aria-label="Code sample" className="flex">
              {samples.map((s) => (
                <button
                  key={s.id}
                  role="tab"
                  aria-selected={s.id === active}
                  onClick={() => setActive(s.id)}
                  className={`border-b-2 px-3 py-3 text-[14px] transition-colors ${
                    s.id === active ? "border-white text-white" : "border-transparent text-white/55 hover:text-white/80"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
            <button onClick={copy} className="rounded-md px-2.5 py-1 text-[13px] text-white/60 hover:bg-white/10 hover:text-white">
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <pre className="overflow-x-auto px-5 py-5 font-mono text-[13px] leading-[1.75] text-white/85" role="tabpanel">
            {sample.code}
          </pre>
          <p className="border-t border-white/10 px-5 py-3 text-[13px] text-white/55">{sample.note}</p>
        </div>
      </div>
    </section>
  );
}
