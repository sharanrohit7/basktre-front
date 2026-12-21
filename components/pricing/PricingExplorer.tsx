"use client";

import { useMemo, useState } from "react";
import ModelTable, { modelFeatures } from "@/components/models/ModelTable";
import type { Provider } from "@/types";
import { brandColor, providerBrand } from "@/lib/pricing";

type Sort = "name" | "input" | "output";

export default function PricingExplorer({ providers }: { providers: Provider[] }) {
  const [query, setQuery] = useState("");
  const [brand, setBrand] = useState("All");
  const [toolsOnly, setToolsOnly] = useState(false);
  const [sort, setSort] = useState<Sort>("name");

  const brands = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of providers) {
      const b = providerBrand(p.tag.toLowerCase());
      counts.set(b, (counts.get(b) ?? 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [providers]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return providers
      .filter((p) => brand === "All" || providerBrand(p.tag.toLowerCase()) === brand)
      .filter((p) => !toolsOnly || modelFeatures(p).some((f) => f.includes("ools")))
      .filter((p) => !q || `${p.name} ${p.tag}`.toLowerCase().includes(q))
      .sort((a, b) =>
        sort === "name"
          ? a.name.localeCompare(b.name)
          : sort === "input"
            ? a.input_cost_per_1m - b.input_cost_per_1m
            : a.output_cost_per_1m - b.output_cost_per_1m
      );
  }, [providers, query, brand, toolsOnly, sort]);

  if (!providers.length) {
    return (
      <div className="mt-8 rounded-[var(--radius-lg)] border border-[var(--border)] bg-white p-6">
        <strong>Live prices could not be loaded.</strong>
        <p className="mt-2 text-[var(--text-2)]">Try again in a minute. Model prices carry zero Basktre token markup. INR top-ups add a 4% platform fee, 18% GST and a 2% FX spread.</p>
      </div>
    );
  }

  const chip = (active: boolean) =>
    `inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[14px] transition-colors ${
      active ? "border-[var(--text)] bg-[var(--text)] text-white" : "border-[var(--border)] bg-white text-[var(--text-2)] hover:border-[var(--text-3)]"
    }`;

  return (
    <div className="not-prose mt-8">
      <div className="flex flex-wrap gap-3">
        <input
          className="min-w-[240px] flex-1 rounded-[var(--radius-md)] border border-[var(--border)] bg-white px-4 py-2.5 text-[15px]"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by model name or tag"
          aria-label="Search models"
        />
        <select
          className="rounded-[var(--radius-md)] border border-[var(--border)] bg-white px-3 text-[15px]"
          value={sort}
          onChange={(e) => setSort(e.target.value as Sort)}
          aria-label="Sort models"
        >
          <option value="name">Sort by name</option>
          <option value="input">Lowest input price</option>
          <option value="output">Lowest output price</option>
        </select>
      </div>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Filter by provider">
        <button className={chip(brand === "All")} aria-pressed={brand === "All"} onClick={() => setBrand("All")}>
          All providers <span className="opacity-60">{providers.length}</span>
        </button>
        {brands.map(([b, count]) => (
          <button key={b} className={chip(brand === b)} aria-pressed={brand === b} onClick={() => setBrand(brand === b ? "All" : b)}>
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: brandColor(b) }} aria-hidden="true" />
            {b} <span className="opacity-60">{count}</span>
          </button>
        ))}
        <button className={chip(toolsOnly)} aria-pressed={toolsOnly} onClick={() => setToolsOnly((v) => !v)}>
          Supports tools
        </button>
      </div>
      <p className="mt-4 text-[14px] text-[var(--text-3)]" aria-live="polite">
        {rows.length} {rows.length === 1 ? "model" : "models"}
      </p>
      <div className="mt-3">
        {rows.length > 0 ? (
          <ModelTable providers={rows} caption="Model prices" />
        ) : (
          <p className="rounded-[var(--radius-lg)] border border-[var(--border)] bg-white p-6 text-[var(--text-2)]">
            No models match these filters. Clear the search or pick another provider.
          </p>
        )}
      </div>
    </div>
  );
}
