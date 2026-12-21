"use client";

import { useMemo, useState } from "react";
import type { Provider } from "@/types";
import { estimateCost, formatPrice, providerBrand, providerColor } from "@/lib/pricing";

const DEFAULTS = { input: 1000, output: 500, requests: 1000 };

/** One model from each of the first three providers, so the default comparison is useful. */
function defaultSelection(providers: Provider[]): string[] {
  const seen = new Set<string>();
  const picks: string[] = [];
  for (const p of providers) {
    const brand = providerBrand(p.tag.toLowerCase());
    if (seen.has(brand)) continue;
    seen.add(brand);
    picks.push(p.tag);
    if (picks.length === 3) break;
  }
  return picks;
}

export default function CostCalculator({ providers }: { providers: Provider[] }) {
  const [input, setInput] = useState(DEFAULTS.input);
  const [output, setOutput] = useState(DEFAULTS.output);
  const [requests, setRequests] = useState(DEFAULTS.requests);
  const [selected, setSelected] = useState<string[]>(() => defaultSelection(providers));
  const [filter, setFilter] = useState("");

  const valid = [input, output, requests].every((n) => Number.isFinite(n) && n >= 0);
  const results = useMemo(
    () =>
      valid
        ? providers
            .filter((p) => selected.includes(p.tag))
            .map((p) => ({ p, ...estimateCost(p, input, output, requests) }))
            .sort((a, b) => a.total - b.total)
        : [],
    [providers, selected, input, output, requests, valid]
  );
  const max = results.reduce((m, r) => Math.max(m, r.total), 0);
  const visible = providers.filter((p) => `${p.name} ${p.tag}`.toLowerCase().includes(filter.trim().toLowerCase()));

  const toggle = (tag: string) => setSelected((s) => (s.includes(tag) ? s.filter((x) => x !== tag) : [...s, tag]));
  const reset = () => {
    setInput(DEFAULTS.input);
    setOutput(DEFAULTS.output);
    setRequests(DEFAULTS.requests);
    setSelected(defaultSelection(providers));
    setFilter("");
  };

  if (!providers.length) {
    return (
      <div className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-white p-6">
        Live prices could not be loaded, so estimates are unavailable. Try again in a minute.
      </div>
    );
  }

  const field = "mt-2 w-full rounded-[var(--radius-md)] border border-[var(--border)] bg-white px-3 py-2.5 font-mono text-[15px] tabular-nums";

  return (
    <div className="grid gap-8 lg:grid-cols-[340px_1fr]">
      <form className="h-fit rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface-sunken)] p-6" onSubmit={(e) => e.preventDefault()}>
        <h2 className="text-[17px] font-semibold">Your workload</h2>
        <label className="mt-5 block text-[14px] font-medium">
          Input tokens per request
          <input type="number" min="0" value={input} onChange={(e) => setInput(Number(e.target.value))} className={field} />
        </label>
        <label className="mt-4 block text-[14px] font-medium">
          Output tokens per request
          <input type="number" min="0" value={output} onChange={(e) => setOutput(Number(e.target.value))} className={field} />
        </label>
        <label className="mt-4 block text-[14px] font-medium">
          Number of requests
          <input type="number" min="0" value={requests} onChange={(e) => setRequests(Number(e.target.value))} className={field} />
        </label>
        {!valid && <p className="mt-3 text-[14px] text-[var(--danger)]">Enter a number of zero or more in each field.</p>}

        <fieldset className="mt-6 border-t border-[var(--border)] pt-5">
          <legend className="sr-only">Models to compare</legend>
          <div className="flex items-baseline justify-between">
            <span className="text-[15px] font-semibold">Models to compare</span>
            <span className="text-[13px] text-[var(--text-3)]">{selected.length} selected</span>
          </div>
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Find a model"
            aria-label="Find a model"
            className="mt-3 w-full rounded-[var(--radius-md)] border border-[var(--border)] bg-white px-3 py-2 text-[14px]"
          />
          <div className="mt-2 max-h-64 overflow-y-auto">
            {visible.map((p) => (
              <label key={p.tag} className="flex cursor-pointer items-center gap-2.5 rounded-md px-1.5 py-1.5 text-[14px] hover:bg-white">
                <input type="checkbox" checked={selected.includes(p.tag)} onChange={() => toggle(p.tag)} className="accent-[var(--accent)]" />
                <span className="provider-line" style={{ background: providerColor(p.tag), height: 14 }} aria-hidden="true" />
                {p.name}
              </label>
            ))}
          </div>
        </fieldset>
        <button type="button" onClick={reset} className="btn-secondary mt-5 w-full">
          Reset
        </button>
      </form>

      <div>
        <h2 className="text-[22px] font-semibold tracking-[-0.02em]">Estimated cost</h2>
        <p className="mt-1 text-[15px] text-[var(--text-2)]">
          Cheapest first. Totals include the 4% platform fee on top-ups. INR payments also add 18% GST and a 2% FX spread, not shown here. BYOK traffic costs $0. Auto routing may choose a different model.
        </p>
        <ol className="mt-5 space-y-3">
          {results.map(({ p, usageCost, topUpFee, total }) => (
            <li key={p.tag} className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-white p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="provider-line" style={{ background: providerColor(p.tag), height: 30 }} aria-hidden="true" />
                  <div>
                    <div className="font-semibold">{p.name}</div>
                    <div className="font-mono text-[12px] text-[var(--text-3)]">{p.tag}</div>
                  </div>
                </div>
                <strong className="font-mono text-[22px] font-medium tabular-nums">{formatPrice(total)}</strong>
              </div>
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-[var(--tag-bg)]" aria-hidden="true">
                <div className="h-full rounded-full" style={{ width: `${max > 0 ? Math.max((total / max) * 100, 2) : 0}%`, background: providerColor(p.tag) }} />
              </div>
              <dl className="mt-3 flex flex-wrap gap-x-8 gap-y-1 text-[14px]">
                <div className="flex gap-2">
                  <dt className="text-[var(--text-3)]">Model usage</dt>
                  <dd className="font-mono tabular-nums">{formatPrice(usageCost)}</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="text-[var(--text-3)]">4% funding fee</dt>
                  <dd className="font-mono tabular-nums">{formatPrice(topUpFee)}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ol>
        {selected.length === 0 && (
          <p className="mt-5 rounded-[var(--radius-lg)] border border-dashed border-[var(--border-dark)] p-6 text-[var(--text-2)]">
            Pick at least one model on the left to see its estimate.
          </p>
        )}
      </div>
    </div>
  );
}
