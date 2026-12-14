const lines = [
  { name: "OpenAI", model: "gpt-4.1-mini", color: "var(--p-openai)", y: 50 },
  { name: "Anthropic", model: "claude-haiku-4-5", color: "var(--p-anthropic)", y: 115 },
  { name: "Google", model: "gemini-2.5-flash", color: "var(--p-google)", y: 180 },
  { name: "Meta", model: "llama-3.3-70b", color: "var(--p-meta)", y: 245 },
  { name: "DeepSeek", model: "deepseek-v4-flash", color: "var(--p-deepseek)", y: 310 }
];

const JUNCTION_X = 200;
const BEND_X = 240;
const END_X = 450;

/** Transit-map path: out of the router, a 45° bend, then level to the model. */
function routePath(y: number) {
  const dy = y - 180;
  return `M ${JUNCTION_X} 180 L ${BEND_X} 180 L ${BEND_X + Math.abs(dy)} ${y} L ${END_X} ${y}`;
}

const points = [
  {
    title: "Automatic routing",
    body: 'Send model "auto" and each request goes to a model that can handle it at low cost. Add a session ID to keep a conversation on one model.'
  },
  {
    title: "Pinned models",
    body: "Name a model tag whenever you need the same model every time, for evaluations or behaviour you have tested."
  },
  {
    title: "Fallbacks",
    body: "Give any model up to 3 fallbacks. If it fails before it starts answering, Basktre tries them in order and tells you which one answered."
  },
  {
    title: "Key failover",
    body: "Using your own provider keys? Add up to 3 per provider. A rate limit or outage on one key moves the request to the next."
  }
];

export default function RoutingSection() {
  return (
    <section className="border-y border-[var(--border)] bg-[var(--surface-sunken)]">
      <div className="mx-auto max-w-[1120px] px-6 py-20 lg:px-12 lg:py-28">
        <h2 className="font-display max-w-[22ch] text-[clamp(30px,3.6vw,42px)] leading-[1.08]">
          Routing and fallbacks you can see.
        </h2>
        <div className="mt-12 grid items-start gap-12 lg:grid-cols-[1.15fr_1fr]">
          <figure className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-white p-4">
            <svg viewBox="0 20 620 320" className="h-auto w-full" role="img" aria-labelledby="route-title">
              <title id="route-title">A request from your app is routed to claude-haiku-4-5, with gemini-2.5-flash as its fallback</title>
              {lines.map((l) => (
                <path
                  key={l.name}
                  d={routePath(l.y)}
                  stroke={l.color}
                  strokeWidth="3"
                  fill="none"
                  strokeLinejoin="round"
                  opacity={l.name === "Anthropic" ? 1 : 0.22}
                />
              ))}
              <path d={`M 320 115 L 320 150 L 350 180 L ${END_X} 180`} stroke="var(--p-google)" strokeWidth="2.5" strokeDasharray="6 6" fill="none" />
              <text x="328" y="146" fill="var(--p-google)" fontSize="12" fontFamily="var(--font-mono)">fallback</text>
              <path d={`M 36 180 L ${JUNCTION_X} 180`} stroke="var(--text)" strokeWidth="5" />
              <path d={routePath(115)} stroke="var(--p-anthropic)" strokeWidth="6" fill="none" strokeLinejoin="round" />
              <circle cx="36" cy="180" r="9" fill="#fff" stroke="var(--text)" strokeWidth="3" />
              <text x="36" y="214" textAnchor="middle" fill="var(--text)" fontSize="15" fontWeight="600">Your app</text>
              <rect x={JUNCTION_X - 16} y="164" width="32" height="32" rx="7" fill="var(--text)" />
              <text x={JUNCTION_X} y="150" textAnchor="middle" fill="var(--text)" fontSize="15" fontWeight="600">Basktre</text>
              {lines.map((l) => {
                const lit = l.name === "Anthropic" || l.name === "Google";
                return (
                  <g key={`${l.name}-stop`} opacity={lit ? 1 : 0.45}>
                    <circle cx={END_X} cy={l.y} r="8" fill="#fff" stroke={l.color} strokeWidth="3" />
                    <text x={END_X + 18} y={l.y - 2} fill="var(--text)" fontSize="15" fontWeight="600">{l.name}</text>
                    <text x={END_X + 18} y={l.y + 14} fill="var(--text-3)" fontSize="12" fontFamily="var(--font-mono)">{l.model}</text>
                  </g>
                );
              })}
            </svg>
          </figure>
          <dl className="grid gap-7 sm:grid-cols-2 lg:grid-cols-1">
            {points.map((p) => (
              <div key={p.title}>
                <dt className="text-[16px] font-semibold">{p.title}</dt>
                <dd className="mt-1.5 max-w-[46ch] text-[15px] leading-[1.6] text-[var(--text-2)]">{p.body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
