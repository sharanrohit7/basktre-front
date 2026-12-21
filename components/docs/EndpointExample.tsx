"use client";

import { useState } from "react";
import { useTabKeys } from "@/hooks/useTabKeys";

const TABS = [
  { id: "code", label: "Request" },
  { id: "response", label: "Response" }
] as const;

/**
 * Request/response sample for one endpoint. Both panels are in the server HTML
 * (the inactive one is `hidden`), so crawlers and no-JS readers see both.
 */
export default function EndpointExample({ id, code, response }: { id: string; code: string; response: string }) {
  const [active, setActive] = useState<(typeof TABS)[number]["id"]>("code");
  const [copied, setCopied] = useState(false);
  const onKeyDown = useTabKeys(TABS.map((t) => t.id), active, setActive, `${id}-tab-`);

  async function copy() {
    try {
      await navigator.clipboard.writeText(active === "code" ? code : response);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="bg-[var(--ink)] rounded-[var(--radius-lg)] overflow-hidden flex flex-col h-fit xl:sticky xl:top-24">
      <div className="flex items-center gap-1 p-2 bg-white/5 border-b border-white/5">
        <div role="tablist" aria-label="Example" className="flex gap-1" onKeyDown={onKeyDown}>
          {TABS.map((tab) => (
            <button
              key={tab.id}
              id={`${id}-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={active === tab.id}
              aria-controls={`${id}-panel-${tab.id}`}
              tabIndex={active === tab.id ? 0 : -1}
              onClick={() => setActive(tab.id)}
              className={`px-3 py-1.5 rounded-md text-[13px] font-medium transition-colors ${
                active === tab.id ? "bg-white/10 text-white" : "text-white/60 hover:text-white/80"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? "Copied" : `Copy ${active === "code" ? "request" : "response"}`}
          className="ml-auto rounded-md px-2.5 py-1.5 text-[13px] text-white/60 hover:bg-white/10 hover:text-white"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>

      <div
        id={`${id}-panel-code`}
        role="tabpanel"
        aria-labelledby={`${id}-tab-code`}
        hidden={active !== "code"}
        tabIndex={0}
        className="p-6 overflow-auto max-h-[500px]"
      >
        <pre className="font-mono text-[13px] text-white/85 leading-relaxed whitespace-pre-wrap">{code}</pre>
      </div>
      <div
        id={`${id}-panel-response`}
        role="tabpanel"
        aria-labelledby={`${id}-tab-response`}
        hidden={active !== "response"}
        tabIndex={0}
        className="p-6 overflow-auto max-h-[500px]"
      >
        <pre className="font-mono text-[13px] text-[#cfc4fb] leading-relaxed whitespace-pre">{response}</pre>
      </div>
    </div>
  );
}
