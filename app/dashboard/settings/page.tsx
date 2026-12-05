"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/lib/auth";
import {
  updateWorkspace,
  deleteWorkspace,
  getBYOKCredentials,
  upsertBYOKCredential,
  deleteBYOKCredential,
  listFallbacks,
  putFallback,
  deleteFallback,
  listProviders,
  getModelsByProviders,
  formatMutationError,
  isForbiddenError
} from "@/lib/api";
import type { BYOKCredential, WorkspaceFallback } from "@/types";
import EmptyState from "@/components/dashboard/EmptyState";
import CreateWorkspaceModal from "@/components/dashboard/CreateWorkspaceModal";
import { useRouter } from "next/navigation";

const BYOK_PROVIDERS = [
  { value: "openai", label: "OpenAI" },
  { value: "anthropic", label: "Anthropic" },
  { value: "deepseek", label: "DeepSeek" }
] as const;

interface CredentialDraftRow {
  id: string;
  provider: string;
  name: string;
  apiKey: string;
}

interface FallbackModelOption {
  tag: string;
  name: string;
  provider?: string;
}

function createCredentialRow(provider = "openai"): CredentialDraftRow {
  return {
    id: `${provider}-${Math.random().toString(36).slice(2, 9)}`,
    provider,
    name: "",
    apiKey: ""
  };
}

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
  const [credentials, setCredentials] = useState<BYOKCredential[]>([]);
  const [credentialRows, setCredentialRows] = useState<CredentialDraftRow[]>(() => [
    createCredentialRow("openai")
  ]);
  const [credentialLoading, setCredentialLoading] = useState(false);

  const [fallbacks, setFallbacks] = useState<WorkspaceFallback[]>([]);
  const [fallbacksLoading, setFallbacksLoading] = useState(false);
  const [fallbackSaving, setFallbackSaving] = useState(false);
  const [fallbackAccessError, setFallbackAccessError] = useState<string | null>(null);
  const [fallbackWarnings, setFallbackWarnings] = useState<string[]>([]);
  const [primaryModelTag, setPrimaryModelTag] = useState("");
  const [fallbackModels, setFallbackModels] = useState<string[]>([]);
  const [fallbackModelInput, setFallbackModelInput] = useState("");
  const [fallbackActive, setFallbackActive] = useState(true);
  const [availableModels, setAvailableModels] = useState<FallbackModelOption[]>([]);

  const [showCreateWs, setShowCreateWs] = useState(false);

  const prevWorkspaceIdRef = useRef<number | null>(activeWorkspace?.id ?? null);

  const byokProviderTags = useMemo(() => {
    if (activeWorkspaceMode !== "byok") return [];
    const tags = new Set<string>();
    for (const credential of credentials) {
      if (credential.is_active !== false && credential.provider.trim()) {
        tags.add(credential.provider.trim().toLowerCase());
      }
    }
    for (const row of credentialRows) {
      if (row.apiKey.trim() && row.provider.trim()) {
        tags.add(row.provider.trim().toLowerCase());
      }
    }
    return Array.from(tags).sort();
  }, [activeWorkspaceMode, credentials, credentialRows]);

  const byokProviderKey = byokProviderTags.join(",");

  useEffect(() => {
    let cancelled = false;
    if (activeWorkspaceMode === "byok") {
      if (!byokProviderKey || !token) {
        setAvailableModels([]);
        return;
      }
      const tags = byokProviderKey.split(",").filter(Boolean);
      getModelsByProviders(token, tags)
        .then((res) => {
          if (!cancelled && Array.isArray(res.data?.models)) {
            setAvailableModels(
              res.data.models.map((m) => ({
                tag: m.id,
                name: m.name,
                provider: m.provider
              }))
            );
          }
        })
        .catch(() => {
          if (!cancelled) setAvailableModels([]);
        });
      return () => {
        cancelled = true;
      };
    }

    listProviders()
      .then((res) => {
        if (!cancelled && Array.isArray(res.data)) {
          setAvailableModels(res.data.map((m) => ({ tag: m.tag, name: m.name })));
        }
      })
      .catch(() => { /* optional suggestions */ });
    return () => { cancelled = true; };
  }, [activeWorkspaceMode, byokProviderKey, token]);

  // Sync state if activeWorkspace changes
  useEffect(() => {
    setName(activeWorkspaceName);
    if (prevWorkspaceIdRef.current !== activeWorkspaceId) {
      prevWorkspaceIdRef.current = activeWorkspaceId;
      setError(null);
      setSuccess(null);
      // Drop the previous workspace's credentials right away so they are never
      // shown (or deletable) under the newly selected workspace.
      setCredentials([]);
      setCredentialRows([createCredentialRow("openai")]);
      setFallbackWarnings([]);
      setFallbackAccessError(null);
      setPrimaryModelTag("");
      setFallbackModels([]);
      setFallbackModelInput("");
      setFallbackActive(true);
      // A save/delete still in flight for the previous workspace skips its own
      // reset (it checks the workspace id), so clear the flag here.
      setFallbackSaving(false);
    }

    if (!activeWorkspaceId || !token) {
      setCredentials([]);
      setFallbacks([]);
      return;
    }

    let cancelled = false;

    if (activeWorkspaceMode === "byok") {
      getBYOKCredentials(token, activeWorkspaceId)
        .then((response) => {
          if (!cancelled) setCredentials(response.data.credentials ?? []);
        })
        .catch((err) => {
          if (!cancelled) setError(formatMutationError(err, "Failed to load BYOK credentials."));
        });
    } else {
      setCredentials([]);
    }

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
  }, [activeWorkspaceId, activeWorkspaceMode, activeWorkspaceName, token]);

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
    if (!window.confirm(`Are you sure you want to delete ${activeWorkspace.name}? This action cannot be undone.`)) {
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

  function handleAddCredentialRow() {
    setCredentialRows((current) => {
      if (current.length >= BYOK_PROVIDERS.length) return current;
      const usedProviders = new Set(current.map((row) => row.provider));
      const nextProvider =
        BYOK_PROVIDERS.find((item) => !usedProviders.has(item.value))?.value ??
        BYOK_PROVIDERS[0].value;
      return [...current, createCredentialRow(nextProvider)];
    });
  }

  function handleRemoveCredentialRow(rowId: string) {
    setCredentialRows((current) => {
      if (current.length <= 1) return current;
      return current.filter((row) => row.id !== rowId);
    });
  }

  function handleCredentialRowChange(
    rowId: string,
    patch: Partial<Pick<CredentialDraftRow, "provider" | "name" | "apiKey">>
  ) {
    setCredentialRows((current) =>
      current.map((row) => (row.id === rowId ? { ...row, ...patch } : row))
    );
  }

  async function handleCredentialSave(event: React.FormEvent) {
    event.preventDefault();
    const rowsToSave = credentialRows.filter((row) => row.apiKey.trim() !== "");
    if (rowsToSave.length === 0) {
      setError("Enter an API key for at least one provider.");
      return;
    }

    const seenProviders = new Set<string>();
    for (const row of rowsToSave) {
      if (seenProviders.has(row.provider)) {
        setError(`Duplicate provider selected: ${row.provider}. Each provider accepts one active credential.`);
        return;
      }
      seenProviders.add(row.provider);
    }

    const wsId = activeWorkspace!.id;
    setCredentialLoading(true);
    setError(null);
    setSuccess(null);

    const savedList: BYOKCredential[] = [];
    const succeededIds = new Set<string>();
    let firstError: string | null = null;

    try {
      for (const row of rowsToSave) {
        try {
          const response = await upsertBYOKCredential(
            token!,
            wsId,
            row.provider,
            row.apiKey.trim(),
            row.name.trim() || undefined
          );
          savedList.push(response.data.credential);
          succeededIds.add(row.id);
        } catch (err) {
          if (!firstError) {
            firstError = formatMutationError(err, `Failed to save ${row.provider} credential.`);
          }
        }
      }

      // The user switched workspace mid-save: don't merge this workspace's
      // results into the newly selected one.
      if (prevWorkspaceIdRef.current !== wsId) return;

      if (savedList.length > 0) {
        const savedByProvider = new Map(savedList.map((item) => [item.provider, item]));
        setCredentials((current) => [
          ...current.filter((item) => !savedByProvider.has(item.provider)),
          ...savedList
        ]);
        setCredentialRows((current) => {
          const remaining = current.filter((row) => !succeededIds.has(row.id) && row.apiKey.trim() !== "");
          return remaining.length > 0 ? remaining : [createCredentialRow("openai")];
        });
        setSuccess(
          savedList.length === 1
            ? `${savedList[0].provider} credential saved.`
            : `${savedList.length} provider credentials saved (${savedList.map((item) => item.provider).join(", ")}).`
        );
      }

      if (firstError) {
        setError(firstError);
      }
    } finally {
      setCredentialLoading(false);
    }
  }

  async function handleCredentialDelete(providerToDelete: string) {
    if (!window.confirm(`Delete the ${providerToDelete} credential?`)) return;
    const wsId = activeWorkspace!.id;
    setCredentialLoading(true);
    setError(null);
    try {
      await deleteBYOKCredential(token!, wsId, providerToDelete);
      if (prevWorkspaceIdRef.current !== wsId) return;
      setCredentials((current) => current.filter((item) => item.provider !== providerToDelete));
      setSuccess(`${providerToDelete} credential deleted.`);
    } catch (err) {
      if (prevWorkspaceIdRef.current !== wsId) return;
      setError(formatMutationError(err, "Failed to delete BYOK credential."));
    } finally {
      setCredentialLoading(false);
    }
  }

  function parseFallbackInput(raw: string): string[] {
    return raw
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  function handleAddFallbackModel() {
    const incoming = parseFallbackInput(fallbackModelInput);
    if (incoming.length === 0) return;
    setFallbackModels((current) => {
      const next = [...current];
      for (const tag of incoming) {
        if (!next.includes(tag) && next.length < 3) {
          next.push(tag);
        }
      }
      return next;
    });
    setFallbackModelInput("");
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
    setFallbackModels(rule.fallback_models ?? []);
    setFallbackModelInput("");
    setFallbackActive(rule.is_active);
    setFallbackWarnings([]);
    setError(null);
  }

  async function handleFallbackSave(event: React.FormEvent) {
    event.preventDefault();
    const primary = primaryModelTag.trim();
    const pendingTags = parseFallbackInput(fallbackModelInput);
    const orderedFallbacks = [...fallbackModels];
    for (const tag of pendingTags) {
      if (!orderedFallbacks.includes(tag) && orderedFallbacks.length < 3) {
        orderedFallbacks.push(tag);
      }
    }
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
      setFallbackModelInput("");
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
        setFallbackModelInput("");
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

      {activeWorkspace.inference_mode === "byok" && (
        <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: 24, marginBottom: 32, boxShadow: "var(--shadow-sm)" }}>
          <h2 style={{ fontSize: 16, fontWeight: 500, fontFamily: "var(--font-serif)", marginBottom: 8 }}>
            Provider Credentials
          </h2>
          <p style={{ fontSize: 13, color: "var(--text-3)", marginBottom: 20 }}>
            Keys are write-only. After saving, only the final four characters are shown.
          </p>

          {credentials.length > 0 && (
            <div style={{ display: "grid", gap: 8, marginBottom: 20 }}>
              {credentials.map((credential) => (
                <div key={credential.provider} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "10px 12px", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)" }}>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{credential.name || credential.provider}</div>
                    <div style={{ fontSize: 12, color: "var(--text-3)" }}>{credential.provider} · ••••{credential.key_suffix}</div>
                  </div>
                  <button type="button" className="btn-danger" disabled={credentialLoading} onClick={() => handleCredentialDelete(credential.provider)}>
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={handleCredentialSave} style={{ display: "grid", gap: 14 }}>
            {credentialRows.map((row, idx) => {
              const selectedElsewhere = new Set(
                credentialRows.filter((other) => other.id !== row.id).map((other) => other.provider)
              );
              return (
                <div
                  key={row.id}
                  style={{
                    display: "grid",
                    gap: 10,
                    padding: 14,
                    border: "1px solid var(--border)",
                    borderRadius: "var(--radius-sm)",
                    background: "var(--surface-hover)"
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text-2)" }}>
                      Provider #{idx + 1}
                    </span>
                    {credentialRows.length > 1 && (
                      <button
                        type="button"
                        className="btn-danger"
                        style={{ fontSize: 12, padding: "4px 10px" }}
                        disabled={credentialLoading}
                        onClick={() => handleRemoveCredentialRow(row.id)}
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                    <div>
                      <label htmlFor={`byok-provider-${row.id}`} style={{ display: "block", fontSize: 13, color: "var(--text-2)", marginBottom: 6 }}>
                        Provider
                      </label>
                      <select
                        id={`byok-provider-${row.id}`}
                        value={row.provider}
                        onChange={(event) => handleCredentialRowChange(row.id, { provider: event.target.value })}
                        disabled={credentialLoading}
                        style={{ width: "100%", padding: "10px 12px", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", background: "var(--surface)" }}
                      >
                        {BYOK_PROVIDERS.map((option) => (
                          <option
                            key={option.value}
                            value={option.value}
                            disabled={selectedElsewhere.has(option.value)}
                          >
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor={`byok-name-${row.id}`} style={{ display: "block", fontSize: 13, color: "var(--text-2)", marginBottom: 6 }}>
                        Credential name (optional)
                      </label>
                      <input
                        id={`byok-name-${row.id}`}
                        type="text"
                        value={row.name}
                        onChange={(event) => handleCredentialRowChange(row.id, { name: event.target.value })}
                        placeholder="Production key"
                        disabled={credentialLoading}
                        style={{ width: "100%", padding: "10px 12px", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", background: "var(--surface)" }}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor={`byok-api-key-${row.id}`} style={{ display: "block", fontSize: 13, color: "var(--text-2)", marginBottom: 6 }}>
                      Provider API key
                    </label>
                    <input
                      id={`byok-api-key-${row.id}`}
                      type="password"
                      value={row.apiKey}
                      onChange={(event) => handleCredentialRowChange(row.id, { apiKey: event.target.value })}
                      placeholder="Enter API key"
                      autoComplete="off"
                      disabled={credentialLoading}
                      style={{ width: "100%", padding: "10px 12px", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", background: "var(--surface)" }}
                    />
                  </div>
                </div>
              );
            })}

            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
              <button
                type="button"
                className="btn-secondary"
                onClick={handleAddCredentialRow}
                disabled={credentialLoading || credentialRows.length >= BYOK_PROVIDERS.length}
              >
                + Add more
              </button>
              <button
                type="submit"
                className="btn-primary"
                disabled={credentialLoading || !credentialRows.some((row) => row.apiKey.trim() !== "")}
              >
                {credentialLoading ? "Saving..." : credentialRows.filter((row) => row.apiKey.trim() !== "").length > 1 ? "Save Credentials" : "Save Credential"}
              </button>
            </div>
          </form>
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
            {byokProviderTags.length > 0
              ? `Showing models for configured BYOK providers: ${byokProviderTags.join(", ")}.`
              : "Add at least one provider API key above to load its available models for fallbacks."}
          </p>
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
          <datalist id="fallback-model-tags">
            {availableModels.map((model) => (
              <option key={model.tag} value={model.tag}>
                {model.provider ? `${model.name} (${model.provider})` : model.name}
              </option>
            ))}
          </datalist>

          <div>
            <label htmlFor="fallback-primary-model" style={{ display: "block", fontSize: 13, color: "var(--text-2)", marginBottom: 6 }}>
              Primary model tag
            </label>
            <input
              id="fallback-primary-model"
              type="text"
              list="fallback-model-tags"
              value={primaryModelTag}
              onChange={(event) => setPrimaryModelTag(event.target.value)}
              placeholder="e.g. gpt-4o"
              required
              disabled={fallbackSaving}
              style={{ width: "100%", padding: "10px 12px", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", background: "var(--surface)" }}
            />
          </div>

          <div>
            <label htmlFor="fallback-model-add" style={{ display: "block", fontSize: 13, color: "var(--text-2)", marginBottom: 6 }}>
              Ordered fallback models (max 3)
            </label>
            <div style={{ display: "flex", gap: 8 }}>
              <input
                id="fallback-model-add"
                type="text"
                list="fallback-model-tags"
                value={fallbackModelInput}
                onChange={(event) => setFallbackModelInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    handleAddFallbackModel();
                  }
                }}
                placeholder="e.g. deepseek-v4-flash (press Add)"
                disabled={fallbackSaving || fallbackModels.length >= 3}
                style={{ flex: 1, padding: "10px 12px", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)", background: "var(--surface)" }}
              />
              <button
                type="button"
                className="btn-secondary"
                onClick={handleAddFallbackModel}
                disabled={fallbackSaving || !fallbackModelInput.trim() || fallbackModels.length >= 3}
                style={{ fontSize: 13, padding: "8px 14px", whiteSpace: "nowrap" }}
              >
                Add
              </button>
            </div>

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
            disabled={fallbackSaving || !primaryModelTag.trim() || (fallbackModels.length === 0 && !fallbackModelInput.trim())}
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
          Deleting a workspace will immediately revoke all associated API keys and permanently remove its analytics data.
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
