import type { Provider } from "@/types";
import { formatPrice, providerBrand, providerColor } from "@/lib/pricing";

/** Features a model declares, in the order people scan for them. */
export function modelFeatures(p: Provider): string[] {
  const caps = p.capabilities ?? {};
  const features: string[] = [];
  if (p.is_tools_supported) features.push(caps.supports_parallel_tools === true ? "Parallel tools" : "Tools");
  if (caps.supports_vision === true) features.push("Vision");
  if (caps.supports_web_search === true) features.push("Web search");
  if (caps.supports_thinking === true) features.push("Reasoning");
  return features;
}

/**
 * Presentational model price table, shared by the home page and the pricing
 * explorer. Has no state, so it renders on the server too.
 */
export default function ModelTable({ providers, caption }: { providers: Provider[]; caption?: string }) {
  return (
    <div className="overflow-x-auto rounded-[var(--radius-lg)] border border-[var(--border)] bg-white">
      <table className="w-full min-w-[680px] border-collapse text-[15px]">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr className="border-b border-[var(--border)] text-left text-[14px] text-[var(--text-3)]">
            <th scope="col" className="px-5 py-3 font-medium">Model</th>
            <th scope="col" className="px-5 py-3 font-medium">Supports</th>
            <th scope="col" className="px-5 py-3 text-right font-medium">Input per 1M tokens</th>
            <th scope="col" className="px-5 py-3 text-right font-medium">Output per 1M tokens</th>
          </tr>
        </thead>
        <tbody>
          {providers.map((p) => {
            const features = modelFeatures(p);
            return (
              <tr key={p.tag} className="border-b border-[var(--border)] last:border-b-0">
                <td className="px-5 py-3.5">
                  <div className="flex items-center gap-3">
                    <span className="provider-line" style={{ background: providerColor(p.tag), height: 28 }} aria-hidden="true" />
                    <div>
                      <div className="font-medium">{p.name}</div>
                      <div className="font-mono text-[12px] text-[var(--text-3)]">
                        {p.tag} <span className="font-sans">by {providerBrand(p.tag.toLowerCase())}</span>
                      </div>
                    </div>
                  </div>
                </td>
                <td className="px-5 py-3.5">
                  <div className="flex flex-wrap gap-1.5">
                    {features.length === 0 && <span className="text-[13px] text-[var(--text-3)]">Text</span>}
                    {features.map((f) => (
                      <span
                        key={f}
                        className={`rounded-full px-2 py-0.5 text-[12px] ${
                          f.includes("ools")
                            ? "bg-[var(--accent-light)] text-[var(--accent)]"
                            : "bg-[var(--tag-bg)] text-[var(--text-2)]"
                        }`}
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-5 py-3.5 text-right font-mono text-[14px] tabular-nums">{formatPrice(p.input_cost_per_1m)}</td>
                <td className="px-5 py-3.5 text-right font-mono text-[14px] tabular-nums">{formatPrice(p.output_cost_per_1m)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
