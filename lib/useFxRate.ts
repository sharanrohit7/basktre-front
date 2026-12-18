"use client";

import { useEffect, useState } from "react";
import { getFxRate } from "@/lib/api";
import type { FxRate } from "@/types";

/** How long a fetched rate (or "no rate set") is reused before the next mount refetches. */
const CACHE_TTL_MS = 15 * 60 * 1000;

interface CacheEntry {
  /** Shared by every caller while the request is in flight. */
  promise: Promise<FxRate | null>;
  /** Set once the request succeeds. */
  settled?: { fxRate: FxRate | null; at: number };
}

// Module-level so several components on one page share a single request per workspace.
const cache = new Map<number, CacheEntry>();

function freshValue(workspaceId: number): { fxRate: FxRate | null } | undefined {
  const settled = cache.get(workspaceId)?.settled;
  if (!settled || Date.now() - settled.at > CACHE_TTL_MS) return undefined;
  return settled;
}

function loadFxRate(token: string, workspaceId: number): Promise<FxRate | null> {
  const existing = cache.get(workspaceId);
  if (existing && (!existing.settled || freshValue(workspaceId))) return existing.promise;

  const entry: CacheEntry = {
    promise: getFxRate(token, workspaceId).then(
      (res) => {
        const fxRate = res?.data?.fx_rate ?? null;
        entry.settled = { fxRate, at: Date.now() };
        return fxRate;
      },
      (err: unknown) => {
        // A missing rate is not an error for the UI (503, 403, network): show USD only.
        // Failures are not cached, so the next mount tries again.
        if (cache.get(workspaceId) === entry) cache.delete(workspaceId);
        if (process.env.NODE_ENV === "development") {
          console.debug("[basktre:fx] rate unavailable for workspace", workspaceId, err);
        }
        return null;
      }
    )
  };
  cache.set(workspaceId, entry);
  return entry.promise;
}

/**
 * USD→INR rate for a workspace, for the "≈ ₹" figures beside USD totals.
 * fxRate is null while loading, when no rate is set, and when the request fails.
 */
export function useFxRate(
  token: string | null | undefined,
  workspaceId: number | null | undefined
): { fxRate: FxRate | null; loading: boolean } {
  const [result, setResult] = useState<{ workspaceId: number; fxRate: FxRate | null } | null>(null);

  useEffect(() => {
    if (!token || workspaceId == null) return;
    let cancelled = false;
    loadFxRate(token, workspaceId).then((fxRate) => {
      if (!cancelled) setResult({ workspaceId, fxRate });
    });
    return () => {
      cancelled = true;
    };
  }, [token, workspaceId]);

  if (!token || workspaceId == null) return { fxRate: null, loading: false };
  if (result && result.workspaceId === workspaceId) return { fxRate: result.fxRate, loading: false };
  const cached = freshValue(workspaceId);
  if (cached) return { fxRate: cached.fxRate, loading: false };
  return { fxRate: null, loading: true };
}
