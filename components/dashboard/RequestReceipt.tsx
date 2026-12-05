"use client";

import Modal from "@/components/ui/Modal";
import { providerBrand, providerColor } from "@/lib/pricing";
import type { WorkspaceUsage } from "@/types";

function formatCost(n: number) {
  return `$${n.toFixed(n < 0.01 ? 6 : 4)}`;
}

/** Itemised view of one request, like a receipt. Built only from the usage record. */
export default function RequestReceipt({ request, onClose }: { request: WorkspaceUsage | null; onClose: () => void }) {
  if (!request) return null;
  const ok = request.status === "success" || request.status === "completed";
  const lines: [string, React.ReactNode][] = [
    ["Time", new Date(request.created_at).toLocaleString()],
    [
      "Model",
      <span key="m" className="inline-flex items-center gap-2">
        <span className="provider-line" style={{ background: providerColor(request.model_tag), height: 14 }} aria-hidden="true" />
        {request.model_tag}
      </span>
    ],
    ["Provider", providerBrand(request.model_tag.toLowerCase())],
    ["Input tokens", request.input_tokens.toLocaleString()],
    ["Output tokens", request.output_tokens.toLocaleString()],
    ["Total tokens", request.total_tokens.toLocaleString()],
    ["Status", <span key="s" className={ok ? "text-[var(--success)]" : "text-[var(--danger)]"}>{request.status}</span>]
  ];

  return (
    <Modal open onClose={onClose} title={`Request #${request.id}`} maxWidth={420}>
      <div className="receipt -mx-1 bg-[var(--surface-sunken)] px-5 pb-5 pt-6 text-[14px]">
        <dl>
          {lines.map(([k, v]) => (
            <div key={k} className="flex justify-between gap-4 border-b border-[var(--border)] py-2.5">
              <dt className="text-[var(--text-2)]">{k}</dt>
              <dd className="text-right font-mono text-[13px]">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="flex items-baseline justify-between border-b border-dashed border-[var(--text-3)] py-4 font-semibold">
          <span>Cost</span>
          <strong className="font-mono text-[24px] font-medium">{formatCost(request.cost)}</strong>
        </div>
        <p className="mt-3 text-[13px] font-medium text-[var(--success)]">Prompt and response were not stored.</p>
      </div>
    </Modal>
  );
}
