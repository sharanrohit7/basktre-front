"use client";

import { useState } from "react";
import Modal from "@/components/ui/Modal";
import Spinner from "@/components/ui/Spinner";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/components/ui/Toast";
import { createWorkspace } from "@/lib/api";
import type { InferenceMode } from "@/types";

const INFERENCE_MODE_OPTIONS: { value: InferenceMode; label: string; description: string }[] = [
  {
    value: "managed",
    label: "Managed",
    description: "Prepaid wallet & Basktre-managed keys"
  },
  {
    value: "byok",
    label: "BYOK",
    description: "Bring your own provider API keys"
  }
];

export default function CreateWorkspaceModal({
  open,
  onClose
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { token, user, addWorkspace } = useAuth();
  const { addToast } = useToast();
  const [name, setName] = useState("");
  const [inferenceMode, setInferenceMode] = useState<InferenceMode>("managed");
  const [loading, setLoading] = useState(false);

  function generateCode(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 32) || `ws-${Date.now()}`;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    if (!token || !user) {
      addToast("error", "Not authenticated. Please sign in again.");
      return;
    }

    setLoading(true);
    try {
      const code = generateCode(name);
      const res = await createWorkspace(token, code, name.trim(), inferenceMode);
      addWorkspace(res.data.workspace);
      addToast("success", `Workspace "${res.data.workspace.name}" created.`);
      setName("");
      setInferenceMode("managed");
      onClose();
    } catch (err) {
      addToast("error", err instanceof Error ? err.message : "Failed to create workspace.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="New Workspace">
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 18 }}>
          <label
            htmlFor="workspace-name"
            style={{
              display: "block",
              fontSize: 13,
              fontWeight: 500,
              marginBottom: 6,
              color: "var(--text-2)"
            }}
          >
            Workspace name
          </label>
          <input
            id="workspace-name"
            type="text"
            placeholder="e.g. My Project"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={loading}
            autoFocus
            style={{
              width: "100%",
              padding: "10px 14px",
              borderRadius: "var(--radius-md)",
              border: "1px solid var(--border)",
              background: "var(--bg)",
              fontSize: 14,
              outline: "none",
              transition: "border-color 0.15s"
            }}
            onFocus={(e) => (e.currentTarget.style.borderColor = "var(--accent)")}
            onBlur={(e) => (e.currentTarget.style.borderColor = "var(--border)")}
          />
        </div>

        <div style={{ marginBottom: 22 }}>
          <label
            style={{
              display: "block",
              fontSize: 13,
              fontWeight: 500,
              marginBottom: 8,
              color: "var(--text-2)"
            }}
          >
            Inference mode
          </label>
          <div
            role="radiogroup"
            aria-label="Inference mode"
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 10
            }}
          >
            {INFERENCE_MODE_OPTIONS.map((option) => {
              const selected = inferenceMode === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={loading}
                  onClick={() => setInferenceMode(option.value)}
                  style={{
                    padding: "12px 14px",
                    borderRadius: "var(--radius-md)",
                    border: selected ? "1.5px solid var(--accent)" : "1px solid var(--border)",
                    background: selected ? "var(--accent-light)" : "var(--bg)",
                    textAlign: "left",
                    cursor: loading ? "not-allowed" : "pointer",
                    transition: "border-color 0.15s, background 0.15s"
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 8,
                      marginBottom: 4
                    }}
                  >
                    <span
                      style={{
                        fontSize: 13.5,
                        fontWeight: 600,
                        color: selected ? "var(--accent)" : "var(--text)"
                      }}
                    >
                      {option.label}
                    </span>
                    <span
                      style={{
                        width: 14,
                        height: 14,
                        borderRadius: "50%",
                        border: selected
                          ? "4px solid var(--accent)"
                          : "1.5px solid var(--border-dark)",
                        background: "var(--surface)",
                        flexShrink: 0
                      }}
                    />
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      lineHeight: 1.4,
                      color: selected ? "var(--text-2)" : "var(--text-3)"
                    }}
                  >
                    {option.description}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="btn-secondary"
            style={{ fontSize: 13, padding: "8px 16px" }}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading || !name.trim()}
            className="btn-accent"
            style={{ fontSize: 13, padding: "8px 16px" }}
          >
            {loading ? (
              <>
                <Spinner size="sm" white />
                Creating...
              </>
            ) : (
              "Create workspace"
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
}
