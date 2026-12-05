"use client";

import { useState } from "react";
import { useToast } from "@/components/ui/Toast";
import { RecordStatus, type ApiKey } from "@/types";

export default function ApiKeyTable({
  keys,
  onRevoke,
  onShowUsage
}: {
  keys: ApiKey[];
  onRevoke: (keyId: number) => Promise<boolean>;
  onShowUsage: (key: ApiKey) => void;
}) {
  if (keys.length === 0) return null;

  return (
    <div
      style={{
        borderRadius: "var(--radius-lg)",
        border: "1px solid var(--border)",
        overflow: "hidden",
        background: "var(--surface)"
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1.3fr 90px 120px 220px",
          padding: "10px 20px",
          fontSize: 11,
          fontWeight: 600,
          textTransform: "uppercase",
          letterSpacing: "1px",
          color: "var(--text-3)",
          borderBottom: "1px solid var(--border)",
          background: "var(--surface-hover)"
        }}
      >
        <div>Name</div>
        <div>Key Prefix</div>
        <div>Status</div>
        <div>Created</div>
        <div style={{ textAlign: "right" }}>Actions</div>
      </div>

      {/* Rows */}
      {keys.map((key) => (
        <ApiKeyRow key={key.id} entry={key} onRevoke={onRevoke} onShowUsage={onShowUsage} />
      ))}
    </div>
  );
}

function ApiKeyRow({
  entry,
  onRevoke,
  onShowUsage
}: {
  entry: ApiKey;
  onRevoke: (keyId: number) => Promise<boolean>;
  onShowUsage: (key: ApiKey) => void;
}) {
  const { addToast } = useToast();
  const [revoking, setRevoking] = useState(false);

  // Only the prefix is stored; the full key was shown once, at creation.
  async function handleCopyPrefix() {
    try {
      await navigator.clipboard.writeText(entry.prefix);
      addToast("info", "Key prefix copied. The full key cannot be shown again.");
    } catch {
      addToast("error", "Could not copy the prefix.");
    }
  }

  async function handleRevoke() {
    if (!window.confirm(`Revoke "${entry.key_name}"? Requests using it will fail immediately.`)) return;
    setRevoking(true);
    try {
      if (await onRevoke(entry.id)) {
        addToast("info", `Key "${entry.key_name}" revoked.`);
      }
    } finally {
      setRevoking(false);
    }
  }

  const createdDate = new Date(entry.created_at).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });

  const isActive = entry.status === RecordStatus.Active;

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "1fr 1.3fr 90px 120px 220px",
        padding: "14px 20px",
        fontSize: 13,
        borderBottom: "1px solid var(--border)",
        alignItems: "center",
        transition: "background 0.1s"
      }}
      onMouseEnter={(e) => (e.currentTarget.style.background = "var(--surface-hover)")}
      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
    >
      <div style={{ fontWeight: 500 }}>{entry.key_name}</div>
      <div
        style={{
          fontFamily: "var(--font-geist-mono)",
          fontSize: 12,
          color: "var(--text-3)",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap"
        }}
      >
        {entry.prefix}••••••••
      </div>
      <div>
        <span
          style={{
            display: "inline-block",
            fontSize: 11,
            fontWeight: 500,
            padding: "2px 8px",
            borderRadius: "var(--radius-sm)",
            background: isActive ? "var(--success-light)" : "var(--tag-bg)",
            color: isActive ? "var(--success)" : "var(--text-3)",
            border: `1px solid ${isActive ? "rgba(22, 163, 74, 0.2)" : "var(--border)"}`,
          }}
        >
          {isActive ? "active" : "paused"}
        </span>
      </div>
      <div style={{ fontSize: 12, color: "var(--text-3)" }}>{createdDate}</div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 6 }}>
        <button
          onClick={() => onShowUsage(entry)}
          aria-label={`Show usage of ${entry.key_name}`}
          style={{
            padding: "5px 10px",
            borderRadius: "var(--radius-sm)",
            border: "1px solid var(--border)",
            background: "transparent",
            fontSize: 12,
            color: "var(--text-2)",
            cursor: "pointer"
          }}
        >
          Usage
        </button>
        <button
          onClick={handleCopyPrefix}
          aria-label={`Copy key prefix of ${entry.key_name}`}
          title="Copies only the key prefix, to identify the key. The full key is shown once, when it is created."
          style={{
            padding: "5px 10px",
            borderRadius: "var(--radius-sm)",
            border: "1px solid var(--border)",
            background: "transparent",
            fontSize: 12,
            color: "var(--text-2)",
            cursor: "pointer",
            transition: "background 0.15s"
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = "var(--surface-hover)")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
        >
          Copy prefix
        </button>
        {isActive && (
          <button
            onClick={handleRevoke}
            disabled={revoking}
            aria-label={`Revoke key ${entry.key_name}`}
            className="btn-danger"
            style={{ fontSize: 12, padding: "5px 10px" }}
          >
            {revoking ? "…" : "Revoke"}
          </button>
        )}
      </div>
    </div>
  );
}
