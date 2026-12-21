import type { Metadata } from "next";
import Link from "next/link";
import { SeoPage } from "@/components/seo/SeoPage";
export const metadata: Metadata = { title: "Unified LLM API for GPT, Claude & DeepSeek", description: "Access OpenAI, Anthropic and DeepSeek text models through one key and messages API. See request, streaming, model-switching and current compatibility limits.", alternates: { canonical: "/unified-llm-api" } };
export default function Page() { return <SeoPage path="/unified-llm-api" title="One unified LLM API for a growing model catalog" intro="Connect once, then call models currently available in Basktre’s live catalog using one API key and a consistent messages request shape.">
  <h2>What one integration gives you</h2><ul><li>One API key and one wallet across every supported provider.</li><li>OpenAI-compatible Chat Completions at <code>/v1/chat/completions</code> and Anthropic-compatible Messages at <code>/v1/messages</code>, so OpenAI and Anthropic SDKs connect by changing the base URL and streaming every call.</li><li>Tool calling, tool choice and parallel tool calls on models that support them.</li><li>Structured output with <code>response_format</code>, reasoning settings, prompt caching and web search where the model offers them.</li><li>A pinned model tag, or <code>auto</code> for cost-aware routing.</li><li>Per-model input and output token prices with zero Basktre token markup, or $0 from Basktre when you bring your own keys.</li></ul>
  <h2>Switch models in one field</h2><pre>{JSON.stringify({ model: "claude-haiku-4-5", messages: [{ role: "user", content: "Return a concise release-note summary." }], max_tokens: 300, temperature: 0.2, stream: true }, null, 2)}</pre><p>Replace the model tag with any other supported tag, or use <code>auto</code> for cost-aware selection.</p>
  <h2>Use the OpenAI SDK</h2><pre>{`from openai import OpenAI

client = OpenAI(base_url="https://api.basktre.in/v1", api_key="YOUR_BASKTRE_KEY")

stream = client.chat.completions.create(
    model="auto",
    messages=[{"role": "user", "content": "Hello"}],
    stream=True,
)`}</pre>
  <h2>Compatibility boundaries</h2><p>Responses from the compatible endpoints always stream as server-sent events. Every inference request must set <code>stream: true</code>; non-streaming calls return HTTP 400. Basktre handles text and tool calls only. Feature support differs by model, so check the model catalog for tools, web search and reasoning before relying on them.</p>
  <h2>Migration checklist</h2><ol><li>Create a Basktre API key and set it in your SDK or <code>Authorization</code> header.</li><li>Point the SDK base URL at Basktre.</li><li>Map your current model name to a supported Basktre tag, or use <code>auto</code>.</li><li>Check the model catalog for every feature your prompts rely on.</li><li>Add fallbacks in workspace settings for models your product depends on.</li></ol>
  <p>See the exact request fields and examples in the <Link className="underline" href="/docs">API documentation</Link>.</p>
</SeoPage>; }
