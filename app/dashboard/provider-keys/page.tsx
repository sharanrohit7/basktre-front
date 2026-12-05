"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/lib/auth";
import {
  addBYOKCredential,
  deleteBYOKCredential,
  getBYOKCredentials,
  reorderBYOKCredentials,
  formatMutationError
} from "@/lib/api";
import type { BYOKCredential } from "@/types";
import EmptyState from "@/components/dashboard/EmptyState";
import KeyUsageModal from "@/components/dashboard/KeyUsageModal";
import { providerLabel } from "@/components/dashboard/GroupedModelSelect";

const BYOK_PROVIDERS = ["openai", "anthropic", "deepseek"] as const;

/** Matches the router's limit of active keys per provider. */
const MAX_KEYS_PER_PROVIDER = 3;

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "10px 12px",
  border: "1px solid var(--border)",
  borderRadius: "var(--radius-sm)",
  background: "var(--surface)",
  fontSize: 14
};

export default function ProviderKeysPage() {
  const { activeWorkspace, token } = useAuth();
  const [credentials, setCredentials] = useState<BYOKCredential[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [provider, setProvider] = useState<string>("openai");
  const [name, setName] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [usageFor, setUsageFor] = useState<BYOKCredential | null>(null);

  const workspaceId = activeWorkspace?.id ?? null;
  const isBYOK = activeWorkspace?.inference_mode === "byok";
  const workspaceRef = useRef<number | null>(workspaceId);
  workspaceRef.current = workspaceId;

  const load = useCallback(async () => {
    if (!workspaceId || !token || !isBYOK) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await getBYOKCredentials(token, workspaceId);
      if (workspaceRef.current !== workspaceId) return;
      setCredentials(res.data.credentials ?? []);
    } catch (err) {
      if (workspaceRef.current !== workspaceId) return;
      setError(formatMutationError(err, "Failed to load provider keys."));
    } finally {
      if (workspaceRef.current === workspaceId) setLoading(false);
    }
  }, [workspaceId, token, isBYOK]);

  useEffect(() => {
    setCredentials([]);
    setSuccess(null);
    setUsageFor(null);
    load();
  }, [load]);

  // Each key is its own row: several keys of one provider are all shown,
  // grouped by provider in the order they are tried.
  const grouped = useMemo(() => {
    const groups = new Map<string, BYOKCredential[]>();
    for (const credential of credentials) {
      const list = groups.get(credential.provider) ?? [];
      list.push(credential);
      groups.set(credential.provider, list);
    }
    for (const list of Array.from(groups.values())) {
      list.sort((a, b) => a.priority - b.priority || a.credential_id - b.credential_id);
    }
    return Array.from(groups.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [credentials]);

  const activeCount = credentials.filter((c) => c.provider === provider && c.is_active).length;

  async function handleAdd(event: React.FormEvent) {
    event.preventDefault();
    if (!workspaceId || !token || !apiKey.trim()) return;
    const wsId = workspaceId;
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await addBYOKCredential(token, wsId, provider, apiKey.trim(), name.trim() || undefined);
      if (workspaceRef.current !== wsId) return;
      setCredentials((current) => [...current, res.data.credential]);
      setApiKey("");
      setName("");
      setSuccess(`${providerLabel(provider)} key ••••${res.data.credential.key_suffix} added.`);
    } catch (err) {
      if (workspaceRef.current !== wsId) return;
      setError(formatMutationError(err, "Failed to add the key."));
    } finally {
      if (workspaceRef.current === wsId) setBusy(false);
    }
  }

  async function handleDelete(credential: BYOKCredential) {
    if (!workspaceId || !token) return;
    const label = credential.name || `${providerLabel(credential.provider)} ••••${credential.key_suffix}`;
    if (!window.confirm(`Delete "${label}"? The stored key is removed permanently.`)) return;
    const wsId = workspaceId;
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      await deleteBYOKCredential(token, wsId, credential.provider, credential.credential_id);
      if (workspaceRef.current !== wsId) return;
      setCredentials((current) => current.filter((c) => c.credential_id !== credential.credential_id));
      setSuccess(`"${label}" deleted.`);
    } catch (err) {
      if (workspaceRef.current !== wsId) return;
      setError(formatMutationError(err, "Failed to delete the key."));
    } finally {
      if (workspaceRef.current === wsId) setBusy(false);
    }
  }

  async function handleMove(providerTag: string, list: BYOKCredential[], index: number, direction: -1 | 1) {
    if (!workspaceId || !token) return;
    const target = index + direction;
    if (target < 0 || target >= list.length) return;
    const ordered = [...list];
    const [moved] = ordered.splice(index, 1);
    ordered.splice(target, 0, moved);
    const wsId = workspaceId;
    setBusy(true);
    setError(null);
    try {
      const res = await reorderBYOKCredentials(token, wsId, providerTag, ordered.map((c) => c.credential_id));
      if (workspaceRef.current !== wsId) return;
      const updated = res.data.credentials ?? [];
      setCredentials((current) => [...current.filter((c) => c.provider !== providerTag), ...updated]);
    } catch (err) {
      if (workspaceRef.current !== wsId) return;
      setError(formatMutationError(err, "Failed to change the key order."));
    } finally {
      if (workspaceRef.current === wsId) setBusy(false);
    }
  }

  if (!activeWorkspace || !token) {
    return <EmptyState headline="No workspace selected" subtext="Select or create a workspace to manage its provider keys." />;
  }

  if (!isBYOK) {
    return (
      <EmptyState
        headline="Provider keys are for BYOK workspaces"
        subtext={`${activeWorkspace.name} is a managed workspace: Basktre supplies the provider keys and bills your wallet.`}
      />
    );
  }

  return (
    <div style={{ maxWidth: 680, width: "100%" }}>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 20, fontWeight: 600, marginBottom: 4 }}>Provider Keys</h1>
        <p style={{ fontSize: 13, color: "var(--text-3)" }}>
          Your own OpenAI, Anthropic and DeepSeek keys for <strong>{activeWorkspace.name}</strong>. These are not Basktre
          API keys: those are under Gateway Keys. When a provider has several keys, they are tried in order; if one
          fails, the next is used.
        </p>
      </div>

      {error && (
        <div style={{ background: "var(--danger-light)", color: "var(--danger)", padding: "12px 16px", borderRadius: "var(--radius-sm)", fontSize: 13, marginBottom: 20, border: "1px solid rgba(220, 38, 38, 0.2)" }}>
          {error}
        </div>
      )}
      {success && (
        <div style={{ background: "var(--success-light)", color: "var(--success)", padding: "12px 16px", borderRadius: "var(--radius-sm)", fontSize: 13, marginBottom: 20, border: "1px solid rgba(22, 163, 74, 0.2)" }}>
          {success}
        </div>
      )}

      <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: 24, marginBottom: 24, boxShadow: "var(--shadow-sm)" }}>
        <h2 style={{ fontSize: 16, fontWeight: 500, fontFamily: "var(--font-serif)", marginBottom: 16 }}>Saved keys</h2>
        {loading ? (
          <div style={{ fontSize: 13, color: "var(--text-3)" }}>Loading keys…</div>
        ) : grouped.length === 0 ? (
          <div style={{ fontSize: 13, color: "var(--text-3)" }}>No provider keys yet. Add one below.</div>
        ) : (
          <div style={{ display: "grid", gap: 18 }}>
            {grouped.map(([providerTag, list]) => (
              <div key={providerTag}>
                <div style={{ fontSize: 12, fontWeight: 600, color: "var(--text-2)", marginBottom: 8, textTransform: "uppercase", letterSpacing: "0.5px" }}>
                  {providerLabel(providerTag)} · {list.length} {list.length === 1 ? "key" : "keys"}
                </div>
                <div style={{ display: "grid", gap: 8 }}>
                  {list.map((credential, index) => (
                    <div
                      key={credential.credential_id}
                      style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, padding: "10px 12px", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)" }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 500 }}>
                          <span style={{ color: "var(--text-3)", marginRight: 6 }}>#{index + 1}</span>
                          {credential.name || `${providerLabel(credential.provider)} key`}
                          {!credential.is_active && <span style={{ marginLeft: 8, fontSize: 11, color: "var(--text-3)" }}>(inactive)</span>}
                        </div>
                        <div style={{ fontSize: 12, color: "var(--text-3)" }}>
                          ••••{credential.key_suffix}
                          {credential.created_at && ` · added ${new Date(credential.created_at).toLocaleDateString()}`}
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
                        <button type="button" className="btn-secondary" style={{ fontSize: 11, padding: "4px 8px" }} disabled={busy || index === 0} onClick={() => handleMove(providerTag, list, index, -1)} aria-label="Try this key earlier">
                          ↑
                        </button>
                        <button type="button" className="btn-secondary" style={{ fontSize: 11, padding: "4px 8px" }} disabled={busy || index === list.length - 1} onClick={() => handleMove(providerTag, list, index, 1)} aria-label="Try this key later">
                          ↓
                        </button>
                        <button type="button" className="btn-secondary" style={{ fontSize: 12, padding: "4px 10px" }} onClick={() => setUsageFor(credential)}>
                          Usage
                        </button>
                        <button type="button" className="btn-danger" style={{ fontSize: 12, padding: "4px 10px" }} disabled={busy} onClick={() => handleDelete(credential)}>
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: 24, boxShadow: "var(--shadow-sm)" }}>
        <h2 style={{ fontSize: 16, fontWeight: 500, fontFamily: "var(--font-serif)", marginBottom: 6 }}>Add a key</h2>
        <p style={{ fontSize: 13, color: "var(--text-3)", marginBottom: 16 }}>
          Keys are write-only: after saving, only the last four characters are shown. Up to {MAX_KEYS_PER_PROVIDER} keys per provider.
        </p>
        <form onSubmit={handleAdd} style={{ display: "grid", gap: 12 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <div>
              <label htmlFor="byok-provider" style={{ display: "block", fontSize: 13, color: "var(--text-2)", marginBottom: 6 }}>Provider</label>
              <select id="byok-provider" value={provider} onChange={(e) => setProvider(e.target.value)} disabled={busy} style={inputStyle}>
                {BYOK_PROVIDERS.map((tag) => (
                  <option key={tag} value={tag}>{providerLabel(tag)}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="byok-name" style={{ display: "block", fontSize: 13, color: "var(--text-2)", marginBottom: 6 }}>Name (optional)</label>
              <input id="byok-name" type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Production key" maxLength={100} disabled={busy} style={inputStyle} />
            </div>
          </div>
          <div>
            <label htmlFor="byok-api-key" style={{ display: "block", fontSize: 13, color: "var(--text-2)", marginBottom: 6 }}>Provider API key</label>
            <input id="byok-api-key" type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder="Paste the provider's API key" autoComplete="off" disabled={busy} style={inputStyle} />
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button type="submit" className="btn-primary" disabled={busy || !apiKey.trim() || activeCount >= MAX_KEYS_PER_PROVIDER}>
              {busy ? "Saving…" : "Add key"}
            </button>
            {activeCount >= MAX_KEYS_PER_PROVIDER && (
              <span style={{ fontSize: 12, color: "var(--text-3)" }}>
                {providerLabel(provider)} already has {MAX_KEYS_PER_PROVIDER} keys. Delete one to add another.
              </span>
            )}
          </div>
        </form>
      </div>

      {usageFor && (
        <KeyUsageModal
          open
          onClose={() => setUsageFor(null)}
          token={token}
          workspaceId={activeWorkspace.id}
          keyType="byok_credential"
          keyId={usageFor.credential_id}
          keyLabel={`${usageFor.name || providerLabel(usageFor.provider)} ••••${usageFor.key_suffix}`}
        />
      )}
    </div>
  );
}
