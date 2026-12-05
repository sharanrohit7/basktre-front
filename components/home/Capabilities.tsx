const items = [
  { title: "Tool calling", body: "Function tools, tool choice and parallel tool calls on every model that supports them." },
  { title: "Streaming", body: "Text, reasoning and tool-call arguments stream as server-sent events." },
  { title: "Structured output", body: "Ask for JSON or a JSON schema with response_format." },
  { title: "Reasoning", body: "Set reasoning effort or extended thinking on models that offer it." },
  { title: "Vision and web search", body: "Send images, or turn on built-in web search with cited sources." },
  { title: "Your own provider keys", body: "Bring OpenAI, Anthropic and DeepSeek keys and keep using one Basktre key." },
  { title: "Workspaces", body: "Separate projects and teams, each with its own keys, fallbacks and settings." },
  { title: "Pay as you go", body: "Top up a wallet and spend it at listed model prices. No subscription." }
];

export default function Capabilities() {
  return (
    <section className="section">
      <h2 className="font-display max-w-[24ch] text-[clamp(30px,3.6vw,42px)] leading-[1.08]">
        What agents need, on every model.
      </h2>
      <p className="mt-4 max-w-[56ch] text-[17px] leading-[1.65] text-[var(--text-2)]">
        Support varies by model. The model catalog lists what each one can do before you rely on it.
      </p>
      <dl className="mt-12 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <div key={item.title} className="border-t border-[var(--text)] pt-4">
            <dt className="text-[16px] font-semibold">{item.title}</dt>
            <dd className="mt-1.5 text-[15px] leading-[1.6] text-[var(--text-2)]">{item.body}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
