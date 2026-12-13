"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "@/lib/auth";
import { getApiKeys, revokeApiKey, formatMutationError } from "@/lib/api";
import type { ApiKey } from "@/types";
import ApiKeyTable from "@/components/dashboard/ApiKeyTable";
import KeyUsageModal from "@/components/dashboard/KeyUsageModal";
import CreateApiKeyModal from "@/components/dashboard/CreateApiKeyModal";
import CreateWorkspaceModal from "@/components/dashboard/CreateWorkspaceModal";
import EmptyState from "@/components/dashboard/EmptyState";

export default function ApiKeysPage() {
  const { activeWorkspace, token } = useAuth();
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [showCreateWs, setShowCreateWs] = useState(false);
  const [usageKey, setUsageKey] = useState<ApiKey | null>(null);

  const activeWsIdRef = useRef<number | undefined>(activeWorkspace?.id);
  activeWsIdRef.current = activeWorkspace?.id;

  const fetchKeys = useCallback(async () => {
    if (!activeWorkspace || !token) return;
    const wsId = activeWorkspace.id;
    setLoading(true);
    setError(null);
    try {
      const res = await getApiKeys(token, wsId);
      if (activeWsIdRef.current !== wsId) return;
      // Revoked keys are not returned; paused (inactive) keys are listed.
      setKeys(res.data?.api_keys ?? []);
    } catch (e: unknown) {
      if (activeWsIdRef.current !== wsId) return;
      setError(formatMutationError(e, "Failed to load API keys"));
    } finally {
      if (activeWsIdRef.current !== wsId) return;
      setLoading(false);
    }
  }, [activeWorkspace, token]);

  useEffect(() => {
    setKeys([]);
    setError(null);
    setUsageKey(null);
  }, [activeWorkspace?.id]);

  useEffect(() => {
    fetchKeys();
  }, [fetchKeys]);

  async function handleRevoke(keyId: number): Promise<boolean> {
    if (!activeWorkspace || !token) return false;
    const wsId = activeWorkspace.id;
    try {
      await revokeApiKey(token, wsId, keyId);
      if (activeWsIdRef.current !== wsId) return false;
      // Revoked keys are deleted server-side; drop it from the list.
      setKeys((prev) => prev.filter((k) => k.id !== keyId));
      return true;
    } catch (e: unknown) {
      if (activeWsIdRef.current !== wsId) return false;
      setError(formatMutationError(e, "Failed to revoke key"));
      return false;
    }
  }

  function handleKeyCreated() {
    // Refresh the list from the API to get the new key entry
    fetchKeys();
  }

  if (!activeWorkspace) {
    return (
      <>
        <div style={{ marginBottom: 32 }}>
          <h1 className="font-display" style={{ fontSize: 28, lineHeight: 1.1, marginBottom: 6 }}>Gateway keys</h1>
          <p style={{ fontSize: 13, color: "var(--text-3)" }}>Basktre API keys your apps use to call the gateway</p>
        </div>
        <EmptyState
          headline="No workspace selected"
          subtext="Create or select a workspace from the sidebar to manage gateway keys."
          icon={
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: 18,
                background: "var(--tag-bg)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 24,
                color: "var(--text-3)"
              }}
            >
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                <path
                  d="M20 14a6 6 0 1 0-4.5 5.81V22h3v3h3v-3h1.5v-3H20v-5z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="14" cy="14" r="1.5" fill="currentColor" />
              </svg>
            </div>
          }
          action={
            <button
              onClick={() => setShowCreateWs(true)}
              className="btn-accent"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              Create a workspace
            </button>
          }
        />
        <CreateWorkspaceModal open={showCreateWs} onClose={() => setShowCreateWs(false)} />
      </>
    );
  }

  return (
    <>
      {/* Page header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 32
        }}
      >
        <div>
          <h1 className="font-display" style={{ fontSize: 28, lineHeight: 1.1, marginBottom: 6 }}>Gateway keys</h1>
          <p style={{ fontSize: 13, color: "var(--text-3)" }}>
            Basktre API keys for <strong>{activeWorkspace.name}</strong>. Send one in the <code>api-key</code> header
            (or as <code>Authorization: Bearer</code> on the OpenAI and Anthropic routes).
            {activeWorkspace.inference_mode === "byok" && " Your OpenAI, Anthropic and DeepSeek keys live under Provider Keys."}
          </p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-accent" style={{ fontSize: 13 }}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M7 2v10M2 7h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          Generate new key
        </button>
      </div>

      {/* Error banner */}
      {error && (
        <div
          style={{
            background: "var(--danger-light)",
            color: "var(--danger)",
            padding: "12px 16px",
            borderRadius: "var(--radius-sm)",
            fontSize: 13,
            marginBottom: 24,
            border: "1px solid var(--danger-border)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center"
          }}
        >
          <span>{error}</span>
          <button
            onClick={fetchKeys}
            style={{
              padding: "4px 10px",
              borderRadius: "var(--radius-sm)",
              border: "1px solid var(--danger)",
              background: "transparent",
              color: "var(--danger)",
              fontSize: 12,
              cursor: "pointer"
            }}
          >
            Retry
          </button>
        </div>
      )}

      {/* Loading skeleton */}
      {loading ? (
        <div
          style={{
            borderRadius: "var(--radius-lg)",
            border: "1px solid var(--border)",
            overflow: "hidden",
            background: "var(--surface)"
          }}
        >
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 52, marginBottom: 1 }} />
          ))}
        </div>
      ) : keys.length > 0 ? (
        <ApiKeyTable keys={keys} onRevoke={handleRevoke} onShowUsage={setUsageKey} />
      ) : (
        <EmptyState
          headline="No gateway keys yet"
          subtext="Generate your first Basktre API key to start making requests through the gateway."
          icon={
            <div
              style={{
                width: 72,
                height: 72,
                borderRadius: 18,
                background: "var(--accent-light)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 24,
                color: "var(--accent)"
              }}
            >
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                <path
                  d="M20 14a6 6 0 1 0-4.5 5.81V22h3v3h3v-3h1.5v-3H20v-5z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="14" cy="14" r="1.5" fill="currentColor" />
              </svg>
            </div>
          }
          action={
            <button onClick={() => setShowCreate(true)} className="btn-accent">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M7 2v10M2 7h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              Generate your first key
            </button>
          }
        />
      )}

      <CreateApiKeyModal key={activeWorkspace.id} open={showCreate} onClose={() => setShowCreate(false)} onKeyCreated={handleKeyCreated} />
      <CreateWorkspaceModal open={showCreateWs} onClose={() => setShowCreateWs(false)} />
      {usageKey && token && (
        <KeyUsageModal
          open
          onClose={() => setUsageKey(null)}
          token={token}
          workspaceId={activeWorkspace.id}
          keyType="api_key"
          keyId={usageKey.id}
          keyLabel={`${usageKey.key_name} (${usageKey.prefix}…)`}
        />
      )}
    </>
  );
}
