"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import {
  updateWorkspace,
  deleteWorkspace,
  listFallbacks,
  putFallback,
  deleteFallback,
  getWorkspaceModels,
  formatMutationError,
  isForbiddenError
} from "@/lib/api";
import type { ProviderModels, WorkspaceFallback } from "@/types";
import EmptyState from "@/components/dashboard/EmptyState";
import CreateWorkspaceModal from "@/components/dashboard/CreateWorkspaceModal";
import GroupedModelSelect from "@/components/dashboard/GroupedModelSelect";
import { useRouter } from "next/navigation";

const MAX_FALLBACKS = 3;

export default function SettingsPage() {
  const {
    activeWorkspace,
    workspaces,
    token,
    setActiveWorkspace,
    updateWorkspaceInState,
    removeWorkspace
  } = useAuth();
  const router = useRouter();
  const activeWorkspaceId = activeWorkspace?.id ?? null;
  const activeWorkspaceName = activeWorkspace?.name ?? "";
  const activeWorkspaceMode = activeWorkspace?.inference_mode;
  const [name, setName] = useState(activeWorkspace?.name || "");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [fallbacks, setFallbacks] = useState<WorkspaceFallback[]>([]);
  const [fallbacksLoading, setFallbacksLoading] = useState(false);
  const [fallbackSaving, setFallbackSaving] = useState(false);
  const [fallbackAccessError, setFallbackAccessError] = useState<string | null>(null);
  const [fallbackWarnings, setFallbackWarnings] = useState<string[]>([]);
  const [primaryModelTag, setPrimaryModelTag] = useState("");
  const [fallbackModels, setFallbackModels] = useState<string[]>([]);
  const [fallbackActive, setFallbackActive] = useState(true);
  const [modelGroups, setModelGroups] = useState<ProviderModels[]>([]);
  const [modelsError, setModelsError] = useState<string | null>(null);

  const [showCreateWs, setShowCreateWs] = useState(false);

  const prevWorkspaceIdRef = useRef<number | null>(activeWorkspace?.id ?? null);

  // Models the workspace can use, grouped by provider. The backend applies
  // the workspace type: managed pricing, or the providers with BYOK keys.
  useEffect(() => {
    if (!activeWorkspaceId || !token) {
      setModelGroups([]);
      return;
    }
    let cancelled = false;
    setModelsError(null);
    getWorkspaceModels(token, activeWorkspaceId)
      .then((res) => {
        if (!cancelled) setModelGroups(res.data?.providers ?? []);
      })
      .catch((err) => {
        if (cancelled) return;
        setModelGroups([]);
        setModelsError(formatMutationError(err, "Failed to load models."));
      });
    return () => {
      cancelled = true;
    };
  }, [activeWorkspaceId, token]);

  // Sync state if activeWorkspace changes
  useEffect(() => {
    setName(activeWorkspaceName);
    if (prevWorkspaceIdRef.current !== activeWorkspaceId) {
      prevWorkspaceIdRef.current = activeWorkspaceId;
      setError(null);
      setSuccess(null);
      setFallbackWarnings([]);
      setFallbackAccessError(null);
      setPrimaryModelTag("");
      setFallbackModels([]);
      setFallbackActive(true);
      // A save/delete still in flight for the previous workspace skips its own
      // reset (it checks the workspace id), so clear the flag here.
      setFallbackSaving(false);
    }

    if (!activeWorkspaceId || !token) {
      setFallbacks([]);
      return;
    }

    let cancelled = false;

    setFallbacksLoading(true);
    setFallbackAccessError(null);
    listFallbacks(token, activeWorkspaceId)
      .then((response) => {
        if (!cancelled) setFallbacks(response.data.fallbacks ?? []);
      })
      .catch((err) => {
        if (cancelled) return;
        setFallbacks([]);
        if (isForbiddenError(err)) {
          setFallbackAccessError(formatMutationError(err, "Workspace owner or admin access is required."));
        } else {
          setError(formatMutationError(err, "Failed to load fallback rules."));
        }
      })
      .finally(() => {
        if (!cancelled) setFallbacksLoading(false);
      });

    return () => { cancelled = true; };
  }, [activeWorkspaceId, activeWorkspaceName, token]);

  if (!activeWorkspace || !token) {
    return (
      <>
        <EmptyState
          headline="No workspace selected"
          subtext="Please select or create a workspace to view its settings."
          action={
            <button
              type="button"
              onClick={() => setShowCreateWs(true)}
              className="btn-accent"
            >
              + Create a workspace
            </button>
          }
        />
        <CreateWorkspaceModal open={showCreateWs} onClose={() => setShowCreateWs(false)} />
      </>
    );
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName || trimmedName === activeWorkspace?.name) return;

    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      await updateWorkspace(token!, activeWorkspace!.id, { workspace_name: trimmedName });
      updateWorkspaceInState({ ...activeWorkspace!, name: trimmedName });
      setSuccess("Workspace updated successfully.");
    } catch (err) {
      setError(formatMutationError(err, "Failed to update workspace."));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!activeWorkspace || !token) return;
    if (!window.confirm(`Delete ${activeWorkspace.name}? Its API keys stop working immediately and you cannot restore it from the dashboard.`)) {
      return;
    }

    setDeleting(true);
    setError(null);
    setSuccess(null);
    try {
      await deleteWorkspace(token, activeWorkspace.id);
      removeWorkspace(activeWorkspace.id);
      router.push("/dashboard");
    } catch (err) {
      setError(formatMutationError(err, "Failed to delete workspace."));
    } finally {
      setDeleting(false);
    }
  }

  function handlePrimaryChange(tag: string) {
    setPrimaryModelTag(tag);
    // A model cannot fall back to itself.
    setFallbackModels((current) => current.filter((item) => item !== tag));
  }

  function handleAddFallbackModel(tag: string) {
    if (!tag || tag === primaryModelTag) return;
    setFallbackModels((current) =>
      current.includes(tag) || current.length >= MAX_FALLBACKS ? current : [...current, tag]
    );
  }

  function handleMoveFallbackModel(index: number, direction: -1 | 1) {
    setFallbackModels((current) => {
      const target = index + direction;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
  }

  function handleRemoveFallbackModel(tag: string) {
    setFallbackModels((current) => current.filter((item) => item !== tag));
  }

  function handleEditFallback(rule: WorkspaceFallback) {
    setPrimaryModelTag(rule.primary_model);
    setFallbackModels((rule.fallback_models ?? []).filter((tag) => tag !== rule.primary_model));
    setFallbackActive(rule.is_active);
    setFallbackWarnings([]);
    setError(null);
  }

  async function handleFallbackSave(event: React.FormEvent) {
    event.preventDefault();
    const primary = primaryModelTag.trim();
    // The backend rejects the primary in its own fallback list; never send it.
    const orderedFallbacks = fallbackModels.filter((tag) => tag !== primary).slice(0, MAX_FALLBACKS);
    if (!primary || orderedFallbacks.length === 0 || !activeWorkspace || !token) return;

    const wsId = activeWorkspace.id;
    setFallbackSaving(true);
    setError(null);
    setSuccess(null);
    setFallbackWarnings([]);
    try {
      const res = await putFallback(token, wsId, primary, {
        fallback_models: orderedFallbacks,
        is_active: fallbackActive
      });
      if (prevWorkspaceIdRef.current !== wsId) return;
      const saved = res.data.fallback;
      setFallbacks((current) => [
        ...current.filter((item) => item.primary_model !== saved.primary_model),
        saved
      ]);
      setFallbackWarnings(res.data.warnings ?? []);
      setPrimaryModelTag("");
      setFallbackModels([]);
      setFallbackActive(true);
      setSuccess(`Fallback rule for "${saved.primary_model}" saved.`);
    } catch (err) {
      if (prevWorkspaceIdRef.current !== wsId) return;
      setError(formatMutationError(err, "Failed to save fallback rule."));
    } finally {
      if (prevWorkspaceIdRef.current === wsId) {
        setFallbackSaving(false);
      }
    }
  }

  async function handleFallbackDelete(primaryToDelete: string) {
    if (!activeWorkspace || !token) return;
    if (!window.confirm(`Delete the fallback rule for "${primaryToDelete}"?`)) return;

    const wsId = activeWorkspace.id;
    setFallbackSaving(true);
    setError(null);
    setSuccess(null);
    setFallbackWarnings([]);
    try {
      await deleteFallback(token, wsId, primaryToDelete);
      if (prevWorkspaceIdRef.current !== wsId) return;
      setFallbacks((current) => current.filter((item) => item.primary_model !== primaryToDelete));
      if (primaryModelTag.trim() === primaryToDelete) {
        setPrimaryModelTag("");
        setFallbackModels([]);
        setFallbackActive(true);
      }
      setSuccess(`Fallback rule for "${primaryToDelete}" deleted.`);
    } catch (err) {
      if (prevWorkspaceIdRef.current !== wsId) return;
      setError(formatMutationError(err, "Failed to delete fallback rule."));
    } finally {
      if (prevWorkspaceIdRef.current === wsId) {
        setFallbackSaving(false);
      }
    }
  }

  return (
    <div style={{ maxWidth: 600, width: "100%" }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, flexWrap: "wrap", marginBottom: 32 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 600, marginBottom: 4 }}>Workspace Settings</h1>
          <p style={{ fontSize: 13, color: "var(--text-3)" }}>
            Manage configuration and limits for {activeWorkspace.name}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreateWs(true)}
          className="btn-secondary"
          style={{ fontSize: 13, padding: "8px 14px", whiteSpace: "nowrap" }}
        >
          + New workspace
        </button>
      </div>

      {/* Workspaces Switcher */}
      {workspaces.length > 0 && (
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: 24, marginBottom: 24, boxShadow: "var(--shadow-sm)" }}>
          <h2 style={{ fontSize: 16, fontWeight: 500, fontFamily: "var(--font-serif)", marginBottom: 12 }}>
            Workspaces
          </h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {workspaces.map((ws) => {
              const isActive = ws.id === activeWorkspace.id;
              return (
                <button
                  key={ws.id}
                  type="button"
                  onClick={() => setActiveWorkspace(ws)}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "7px 12px",
                    borderRadius: "var(--radius-sm)",
                    border: `1px solid ${isActive ? "var(--accent)" : "var(--border)"}`,
                    background: isActive ? "var(--accent-light)" : "var(--surface)",
                    color: isActive ? "var(--accent)" : "var(--text-2)",
                    fontSize: 13,
                    fontWeight: isActive ? 600 : 500,
                    cursor: "pointer",
                    transition: "background 0.15s ease, border-color 0.15s ease, color 0.15s ease"
                  }}
                >
                  <span>{ws.name}</span>
                  {ws.inference_mode && (
                    <span style={{ fontSize: 12, opacity: 0.85 }}>
                      ({ws.inference_mode})
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {error && (
        <div style={{ background: "var(--danger-light)", color: "var(--danger)", padding: "12px 16px", borderRadius: "var(--radius-sm)", fontSize: 13, marginBottom: 24, border: "1px solid rgba(220, 38, 38, 0.2)" }}>
          {error}
        </div>
      )}
      
      {success && (
        <div style={{ background: "var(--success-light)", color: "var(--success)", padding: "12px 16px", borderRadius: "var(--radius-sm)", fontSize: 13, marginBottom: 24, border: "1px solid rgba(22, 163, 74, 0.2)" }}>
          {success}
        </div>
      )}

      {/* General Settings */}
      <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: 24, marginBottom: 32, boxShadow: "var(--shadow-sm)" }}>
        <h2 style={{ fontSize: 16, fontWeight: 500, fontFamily: "var(--font-serif)", marginBottom: 16 }}>
          General
        </h2>
        <form onSubmit={handleSave}>
          <div style={{ marginBottom: 20 }}>
            <label style={{ display: "block", fontSize: 13, color: "var(--text-2)", marginBottom: 8 }}>
              Workspace Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              style={{
                width: "100%",
                padding: "10px 12px",
                border: "1px solid var(--border-dark)",
                borderRadius: "var(--radius-sm)",
                fontSize: 14,
                outline: "none",
                background: "var(--surface)",
                color: "var(--text)",
              }}
            />
          </div>
          
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
            <div>
              <label style={{ display: "block", fontSize: 13, color: "var(--text-2)", marginBottom: 8 }}>
                Workspace Code (Identifier)
              </label>
              <input
                type="text"
                value={activeWorkspace.workspace_code}
                disabled
                style={{
                  width: "100%",
                  padding: "10px 12px",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius-sm)",
                  fontSize: 14,
                  background: "var(--surface-hover)",
                  color: "var(--text-3)",
                  cursor: "not-allowed"
                }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: 13, color: "var(--text-2)", marginBottom: 8 }}>
                Inference Mode
              </label>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "10px 12px",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius-sm)",
                  background: "var(--surface-hover)",
                  minHeight: 42
                }}
              >
                <span
                  style={{
                    display: "inline-block",
                    padding: "2px 8px",
                    borderRadius: "var(--radius-sm)",
                    fontSize: 12,
                    fontWeight: 500,
                    background: "var(--accent-light)",
                    color: "var(--accent)"
                  }}
                >
                  {activeWorkspace.inference_mode ?? "—"}
                </span>
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="btn-primary"
            disabled={saving || !name.trim() || name.trim() === activeWorkspace.name}
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>

      {activeWorkspaceMode === "byok" && (
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: 24, marginBottom: 32, boxShadow: "var(--shadow-sm)", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
          <div>
            <h2 style={{ fontSize: 16, fontWeight: 500, fontFamily: "var(--font-serif)", marginBottom: 4 }}>
              Provider Keys (BYOK)
            </h2>
            <p style={{ fontSize: 13, color: "var(--text-3)" }}>
              The OpenAI, Anthropic and DeepSeek keys this workspace uses are managed on their own page.
            </p>
          </div>
          <Link href="/dashboard/provider-keys" className="btn-secondary" style={{ fontSize: 13, padding: "8px 14px", whiteSpace: "nowrap" }}>
            Manage provider keys
          </Link>
        </div>
      )}

      {/* Model Fallbacks */}
      <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: 24, marginBottom: 32, boxShadow: "var(--shadow-sm)" }}>
        <h2 style={{ fontSize: 16, fontWeight: 500, fontFamily: "var(--font-serif)", marginBottom: 8 }}>
          Model Fallbacks
        </h2>
        <p style={{ fontSize: 13, color: "var(--text-3)", marginBottom: activeWorkspaceMode === "byok" ? 10 : 20 }}>
          Configure ordered fallback models (up to 3) when a primary model fails before streaming starts. Requires workspace owner or admin access.
        </p>

        {activeWorkspaceMode === "byok" && (
          <p style={{ fontSize: 12, color: "var(--text-2)", marginBottom: 18 }}>
            Models of providers without a key are shown disabled. Add keys under{" "}
            <Link href="/dashboard/provider-keys" style={{ color: "var(--accent)" }}>Provider Keys</Link>.
          </p>
        )}

        {modelsError && (
          <div style={{ background: "var(--danger-light)", color: "var(--danger)", padding: "10px 14px", borderRadius: "var(--radius-sm)", fontSize: 13, marginBottom: 16, border: "1px solid rgba(220, 38, 38, 0.2)" }}>
            {modelsError}
          </div>
        )}

        {fallbackAccessError && (
          <div style={{ background: "var(--danger-light)", color: "var(--danger)", padding: "10px 14px", borderRadius: "var(--radius-sm)", fontSize: 13, marginBottom: 16, border: "1px solid rgba(220, 38, 38, 0.2)" }}>
            {fallbackAccessError}
          </div>
        )}

        {fallbackWarnings.length > 0 && (
          <div style={{ background: "rgba(245, 158, 11, 0.12)", color: "#b45309", padding: "12px 16px", borderRadius: "var(--radius-sm)", fontSize: 13, marginBottom: 16, border: "1px solid rgba(245, 158, 11, 0.3)" }}>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>Warnings</div>
            <ul style={{ margin: 0, paddingLeft: 18 }}>
              {fallbackWarnings.map((warning, idx) => (
                <li key={idx}>{warning}</li>
              ))}
            </ul>
          </div>
        )}

        {fallbacksLoading ? (
          <div style={{ fontSize: 13, color: "var(--text-3)", marginBottom: 16 }}>Loading fallback rules...</div>
        ) : fallbacks.length > 0 && (
          <div style={{ display: "grid", gap: 10, marginBottom: 20 }}>
            {fallbacks.map((rule) => (
              <div
                key={rule.primary_model}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12,
                  padding: "12px 14px",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius-sm)"
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4, flexWrap: "wrap" }}>
                    <code style={{ fontSize: 13, fontWeight: 600 }}>{rule.primary_model}</code>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 500,
                        padding: "2px 7px",
                        borderRadius: "var(--radius-sm)",
                        background: rule.is_active ? "var(--success-light)" : "var(--surface-hover)",
                        color: rule.is_active ? "var(--success)" : "var(--text-3)"
                      }}
                    >
                      {rule.is_active ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: "var(--text-3)", wordBreak: "break-word" }}>
                    Fallbacks: {(rule.fallback_models ?? []).map((m, i) => `${i + 1}. ${m}`).join(" → ")}
                  </div>
                </div>
                <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ fontSize: 12, padding: "6px 10px" }}
                    disabled={fallbackSaving}
                    onClick={() => handleEditFallback(rule)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn-danger"
                    style={{ fontSize: 12, padding: "6px 10px" }}
                    disabled={fallbackSaving}
                    onClick={() => handleFallbackDelete(rule.primary_model)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleFallbackSave} style={{ display: "grid", gap: 12 }}>
          <div>
            <label htmlFor="fallback-primary-model" style={{ display: "block", fontSize: 13, color: "var(--text-2)", marginBottom: 6 }}>
              Primary model
            </label>
            <GroupedModelSelect
              id="fallback-primary-model"
              label="Primary model"
              providers={modelGroups}
              value={primaryModelTag}
              onChange={handlePrimaryChange}
              placeholder="Choose a provider, then a model"
              disabled={fallbackSaving}
            />
          </div>

          <div>
            <label htmlFor="fallback-model-add" style={{ display: "block", fontSize: 13, color: "var(--text-2)", marginBottom: 6 }}>
              Ordered fallback models (max {MAX_FALLBACKS})
            </label>
            <GroupedModelSelect
              id="fallback-model-add"
              label="Add a fallback model"
              providers={modelGroups}
              value=""
              onChange={handleAddFallbackModel}
              exclude={[primaryModelTag, ...fallbackModels].filter(Boolean)}
              placeholder={
                !primaryModelTag
                  ? "Choose the primary model first"
                  : fallbackModels.length >= MAX_FALLBACKS
                    ? `Maximum of ${MAX_FALLBACKS} fallbacks reached`
                    : "Add a fallback: choose a provider, then a model"
              }
              disabled={fallbackSaving || !primaryModelTag || fallbackModels.length >= MAX_FALLBACKS}
            />

            {fallbackModels.length > 0 && (
              <div style={{ display: "grid", gap: 6, marginTop: 10 }}>
                {fallbackModels.map((tag, index) => (
                  <div
                    key={tag}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 8,
                      padding: "8px 10px",
                      border: "1px solid var(--border)",
                      borderRadius: "var(--radius-sm)",
                      background: "var(--surface-hover)"
                    }}
                  >
                    <span style={{ fontSize: 13 }}>
                      <strong>{index + 1}.</strong> <code>{tag}</code>
                    </span>
                    <div style={{ display: "flex", gap: 4 }}>
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ fontSize: 11, padding: "3px 7px" }}
                        disabled={fallbackSaving || index === 0}
                        onClick={() => handleMoveFallbackModel(index, -1)}
                        aria-label={`Move ${tag} up`}
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        className="btn-secondary"
                        style={{ fontSize: 11, padding: "3px 7px" }}
                        disabled={fallbackSaving || index === fallbackModels.length - 1}
                        onClick={() => handleMoveFallbackModel(index, 1)}
                        aria-label={`Move ${tag} down`}
                      >
                        ↓
                      </button>
                      <button
                        type="button"
                        className="btn-danger"
                        style={{ fontSize: 11, padding: "3px 7px" }}
                        disabled={fallbackSaving}
                        onClick={() => handleRemoveFallbackModel(tag)}
                        aria-label={`Remove ${tag}`}
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 13, color: "var(--text-2)", cursor: "pointer" }}>
            <input
              type="checkbox"
              checked={fallbackActive}
              onChange={(event) => setFallbackActive(event.target.checked)}
              disabled={fallbackSaving}
            />
            Active rule
          </label>

          <button
            type="submit"
            className="btn-primary"
            disabled={fallbackSaving || !primaryModelTag.trim() || fallbackModels.length === 0}
          >
            {fallbackSaving ? "Saving..." : "Save Fallback Rule"}
          </button>
        </form>
      </div>

      {/* Danger Zone */}
      <div style={{ border: "1px solid rgba(220, 38, 38, 0.2)", borderRadius: "var(--radius-lg)", padding: 24 }}>
        <h2 style={{ fontSize: 16, fontWeight: 500, fontFamily: "var(--font-serif)", color: "var(--danger)", marginBottom: 8 }}>
          Danger Zone
        </h2>
        <p style={{ fontSize: 13, color: "var(--text-3)", marginBottom: 16 }}>
          Deleting a workspace immediately revokes its API keys and turns off its provider keys and fallback rules. It is removed from your workspaces; its usage history is kept.
        </p>
        
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          className="btn-danger"
        >
          {deleting ? "Deleting..." : "Delete Workspace"}
        </button>
      </div>

      <CreateWorkspaceModal open={showCreateWs} onClose={() => setShowCreateWs(false)} />
    </div>
  );
}
