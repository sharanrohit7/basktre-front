"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { brandColor } from "@/lib/pricing";
import type { ProviderModels, WorkspaceModel } from "@/types";

/** Rows visible before a list scrolls. */
const VISIBLE_ROWS = 5;
const ROW_HEIGHT = 36;
const LIST_MAX_HEIGHT = VISIBLE_ROWS * ROW_HEIGHT;

const UNAVAILABLE_REASONS: Record<string, string> = {
  no_byok_credential: "Add a provider key to use this model",
  missing_pricing: "Not priced for managed use",
  provider_unsupported: "Provider not supported",
  no_provider: "No provider configured"
};

export function unavailableReasonLabel(reason?: string): string {
  return (reason && UNAVAILABLE_REASONS[reason]) || "Unavailable for this workspace";
}

/** Line colour for a provider id from the backend (openai, anthropic, ...). */
export function providerLineColor(provider: string): string {
  return brandColor(providerLabel(provider));
}

export function providerLabel(provider: string): string {
  const known: Record<string, string> = { openai: "OpenAI", anthropic: "Anthropic", deepseek: "DeepSeek" };
  return known[provider] ?? provider.charAt(0).toUpperCase() + provider.slice(1);
}

interface GroupedModelSelectProps {
  id: string;
  providers: ProviderModels[];
  value: string;
  onChange: (tag: string) => void;
  /** Tags that must not be offered (e.g. the primary model, fallbacks already chosen). */
  exclude?: string[];
  placeholder?: string;
  disabled?: boolean;
  /** Accessible name of the control. */
  label: string;
}

/**
 * Two-level model picker: choose a provider, then one of its models. Each
 * level shows at most five rows and scrolls inside. Excluded models are not
 * listed; models the workspace cannot use are listed disabled with the reason.
 */
export default function GroupedModelSelect({
  id,
  providers,
  value,
  onChange,
  exclude = [],
  placeholder = "Select a model",
  disabled = false,
  label
}: GroupedModelSelectProps) {
  const [open, setOpen] = useState(false);
  const [activeProvider, setActiveProvider] = useState<string | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();

  // Keyed on the contents so a new array with the same tags does not
  // recompute (callers usually pass an inline array).
  const excludeKey = JSON.stringify(exclude);
  const visibleProviders = useMemo(() => {
    const excluded = new Set<string>(JSON.parse(excludeKey) as string[]);
    return providers
      .map((group) => ({ ...group, models: group.models.filter((model) => !excluded.has(model.tag)) }))
      .filter((group) => group.models.length > 0);
  }, [providers, excludeKey]);

  const selected: WorkspaceModel | undefined = useMemo(() => {
    for (const group of providers) {
      const match = group.models.find((model) => model.tag === value);
      if (match) return match;
    }
    return undefined;
  }, [providers, value]);

  function toggle() {
    if (open) {
      setOpen(false);
      return;
    }
    // Open on the selected model's provider, else the first provider.
    const initial =
      (selected && visibleProviders.some((group) => group.provider === selected.provider) && selected.provider) ||
      visibleProviders[0]?.provider ||
      null;
    setActiveProvider(initial);
    setOpen(true);
  }

  useEffect(() => {
    if (!open) return;
    function handlePointer(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  const activeGroup = visibleProviders.find((group) => group.provider === activeProvider) ?? null;

  function choose(model: WorkspaceModel) {
    if (!model.available) return;
    onChange(model.tag);
    setOpen(false);
  }

  const columnStyle: React.CSSProperties = {
    maxHeight: LIST_MAX_HEIGHT,
    overflowY: "auto",
    margin: 0,
    padding: 0,
    listStyle: "none"
  };

  return (
    <div ref={rootRef} style={{ position: "relative" }}>
      <button
        id={id}
        type="button"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        disabled={disabled}
        onClick={toggle}
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          padding: "10px 12px",
          border: "1px solid var(--border)",
          borderRadius: "var(--radius-sm)",
          background: disabled ? "var(--surface-hover)" : "var(--surface)",
          color: selected || value ? "var(--text)" : "var(--text-3)",
          fontSize: 14,
          textAlign: "left",
          cursor: disabled ? "not-allowed" : "pointer"
        }}
      >
        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", display: "inline-flex", alignItems: "center", gap: 8 }}>
          {selected && <span className="provider-line" style={{ background: providerLineColor(selected.provider) }} aria-hidden="true" />}
          {selected ? (
            <>
              {selected.name} <span style={{ color: "var(--text-3)", fontSize: 12 }}>· {providerLabel(selected.provider)} · <code>{selected.tag}</code></span>
            </>
          ) : value ? (
            <code>{value}</code>
          ) : (
            placeholder
          )}
        </span>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
          <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div
          id={listboxId}
          style={{
            position: "absolute",
            zIndex: 50,
            top: "calc(100% + 4px)",
            left: 0,
            right: 0,
            display: "grid",
            gridTemplateColumns: "minmax(120px, 2fr) 3fr",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-sm)",
            background: "var(--surface)",
            boxShadow: "var(--shadow-md, 0 8px 24px rgba(0,0,0,0.12))",
            overflow: "hidden"
          }}
        >
          {visibleProviders.length === 0 ? (
            <div style={{ gridColumn: "1 / -1", padding: "12px 14px", fontSize: 13, color: "var(--text-3)" }}>
              No models available to choose.
            </div>
          ) : (
            <>
              <ul role="listbox" aria-label="Providers" style={{ ...columnStyle, borderRight: "1px solid var(--border)" }}>
                {visibleProviders.map((group) => {
                  const isActive = group.provider === activeProvider;
                  const usable = group.models.filter((model) => model.available).length;
                  return (
                    <li key={group.provider} role="option" aria-selected={isActive}>
                      <button
                        type="button"
                        onMouseEnter={() => setActiveProvider(group.provider)}
                        onFocus={() => setActiveProvider(group.provider)}
                        onClick={() => setActiveProvider(group.provider)}
                        style={{
                          width: "100%",
                          height: ROW_HEIGHT,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 6,
                          padding: "0 12px",
                          border: "none",
                          background: isActive ? "var(--accent-light)" : "transparent",
                          color: isActive ? "var(--accent)" : "var(--text-2)",
                          fontSize: 13,
                          fontWeight: isActive ? 600 : 500,
                          cursor: "pointer",
                          textAlign: "left"
                        }}
                      >
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                          <span className="provider-line" style={{ background: providerLineColor(group.provider) }} aria-hidden="true" />
                          {providerLabel(group.provider)}
                        </span>
                        <span style={{ fontSize: 12, color: "var(--text-3)" }}>{usable}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <ul role="listbox" aria-label={activeGroup ? `${providerLabel(activeGroup.provider)} models` : "Models"} style={columnStyle}>
                {(activeGroup?.models ?? []).map((model) => {
                  const isSelected = model.tag === value;
                  return (
                    <li key={model.tag} role="option" aria-selected={isSelected} aria-disabled={!model.available}>
                      <button
                        type="button"
                        disabled={!model.available}
                        title={model.available ? model.tag : unavailableReasonLabel(model.unavailable_reason)}
                        onClick={() => choose(model)}
                        style={{
                          width: "100%",
                          height: ROW_HEIGHT,
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "center",
                          padding: "0 12px",
                          border: "none",
                          background: isSelected ? "var(--surface-hover)" : "transparent",
                          color: model.available ? "var(--text)" : "var(--text-3)",
                          fontSize: 13,
                          textAlign: "left",
                          cursor: model.available ? "pointer" : "not-allowed",
                          overflow: "hidden"
                        }}
                        onMouseEnter={(event) => {
                          if (model.available) event.currentTarget.style.background = "var(--surface-hover)";
                        }}
                        onMouseLeave={(event) => {
                          if (!isSelected) event.currentTarget.style.background = "transparent";
                        }}
                      >
                        <span style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", width: "100%", lineHeight: 1.2 }}>
                          {model.name}
                        </span>
                        <span style={{ fontSize: 11, color: "var(--text-3)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", width: "100%", lineHeight: 1.2 }}>
                          {model.available ? model.tag : unavailableReasonLabel(model.unavailable_reason)}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  );
}
