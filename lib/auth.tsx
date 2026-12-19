"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";
import { googleLogout } from "@react-oauth/google";
import type { AuthState, User, Workspace } from "@/types";
import { googleLogin, getWorkspacesByUser, setUnauthorizedHandler } from "@/lib/api";

// ─── Storage keys ────────────────────────────────────
const STORAGE_KEY_USER = "basktre_user";
const STORAGE_KEY_TOKEN = "basktre_token";
const STORAGE_KEY_ACTIVE_WS = "basktre_active_workspace";

/** Treat a token as expired this long before its real expiry. */
const EXPIRY_SKEW_MS = 30_000;

/**
 * Expiry (ms since epoch) of a Google ID token, read from its JWT payload, or
 * null when it cannot be read. The signature is not checked here; the gateway
 * verifies the token on every request.
 */
export function tokenExpiresAt(token: string): number | null {
  try {
    const payload = token.split(".")[1];
    if (!payload) return null;
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(payload.length / 4) * 4, "=");
    const exp = JSON.parse(atob(base64))?.exp;
    return typeof exp === "number" ? exp * 1000 : null;
  } catch {
    return null;
  }
}

function isTokenExpired(token: string): boolean {
  const expiresAt = tokenExpiresAt(token);
  return expiresAt !== null && expiresAt - EXPIRY_SKEW_MS <= Date.now();
}

// ─── Context types ───────────────────────────────────
interface AuthContextValue extends AuthState {
  workspaces: Workspace[];
  activeWorkspace: Workspace | null;
  isLoading: boolean;
  login: (googleIdToken: string) => Promise<User>;
  loginWithSession: (authToken: string, userData: User) => Promise<User>;
  logout: () => void;
  addWorkspace: (ws: Workspace) => void;
  updateWorkspaceInState: (ws: Workspace) => void;
  removeWorkspace: (workspaceId: number) => void;
  setActiveWorkspace: (ws: Workspace) => void;
  refreshWorkspaces: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// ─── Provider ────────────────────────────────────────
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [activeWorkspace, setActiveWorkspaceState] = useState<Workspace | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  /** Fetches workspaces from the backend API and updates local state. */
  const fetchWorkspaces = useCallback(async (authToken: string, userId: number) => {
    try {
      const res = await getWorkspacesByUser(authToken, userId);
      const fetched = res.data?.workspaces ?? [];
      setWorkspaces(fetched);

      // Restore the previously active workspace if still valid, otherwise pick first
      const storedActiveWs = localStorage.getItem(STORAGE_KEY_ACTIVE_WS);
      let restoredWs: Workspace | null = null;
      if (storedActiveWs) {
        try {
          restoredWs = JSON.parse(storedActiveWs);
        } catch { /* ignore */ }
      }

      if (restoredWs && fetched.some((ws) => ws.id === restoredWs!.id)) {
        // Find the latest version from the API (name/status might have changed)
        const fresh = fetched.find((ws) => ws.id === restoredWs!.id) ?? restoredWs;
        setActiveWorkspaceState(fresh);
        localStorage.setItem(STORAGE_KEY_ACTIVE_WS, JSON.stringify(fresh));
      } else if (fetched.length > 0) {
        setActiveWorkspaceState(fetched[0]);
        localStorage.setItem(STORAGE_KEY_ACTIVE_WS, JSON.stringify(fetched[0]));
      } else {
        setActiveWorkspaceState(null);
        localStorage.removeItem(STORAGE_KEY_ACTIVE_WS);
      }
    } catch (err) {
      const storedActiveWs = localStorage.getItem(STORAGE_KEY_ACTIVE_WS);
      if (storedActiveWs) {
        try {
          const parsed: Workspace = JSON.parse(storedActiveWs);
          setWorkspaces((prev) => (prev.length > 0 ? prev : [parsed]));
        } catch { /* ignore */ }
      }
      if (process.env.NODE_ENV === "development") {
        console.warn("[basktre:auth] Failed to fetch workspaces:", err);
      }
    }
  }, []);

  // Hydrate from localStorage on mount, then fetch fresh workspaces from API
  useEffect(() => {
    let cancelled = false;

    async function hydrate() {
      try {
        const storedUser = localStorage.getItem(STORAGE_KEY_USER);
        const storedToken = localStorage.getItem(STORAGE_KEY_TOKEN);

        if (storedUser && storedToken && isTokenExpired(storedToken)) {
          // The Google ID token expired while the tab was closed: start signed out.
          localStorage.removeItem(STORAGE_KEY_USER);
          localStorage.removeItem(STORAGE_KEY_TOKEN);
          localStorage.removeItem(STORAGE_KEY_ACTIVE_WS);
        } else if (storedUser && storedToken) {
          const parsedUser: User = JSON.parse(storedUser);
          setUser(parsedUser);
          setToken(storedToken);

          // Restore active workspace immediately for instant UI (will refresh from API)
          const storedActiveWs = localStorage.getItem(STORAGE_KEY_ACTIVE_WS);
          if (storedActiveWs) {
            try {
              setActiveWorkspaceState(JSON.parse(storedActiveWs));
            } catch { /* ignore */ }
          }

          // Fetch workspaces from the API for fresh data
          if (!cancelled) {
            await fetchWorkspaces(storedToken, parsedUser.id);
          }
        }
      } catch {
        // Corrupted storage — clear it
        localStorage.removeItem(STORAGE_KEY_USER);
        localStorage.removeItem(STORAGE_KEY_TOKEN);
        localStorage.removeItem(STORAGE_KEY_ACTIVE_WS);
      }

      if (!cancelled) {
        setIsLoading(false);
      }
    }

    hydrate();
    return () => { cancelled = true; };
  }, [fetchWorkspaces]);

  const applySession = useCallback(
    async (authToken: string, userData: User) => {
      setUser(userData);
      setToken(authToken);
      localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(userData));
      localStorage.setItem(STORAGE_KEY_TOKEN, authToken);
      await fetchWorkspaces(authToken, userData.id);
      return userData;
    },
    [fetchWorkspaces]
  );

  const login = useCallback(
    async (googleIdToken: string) => {
      // The backend derives identity exclusively from the verified Google ID token.
      const response = await googleLogin(googleIdToken);
      return applySession(googleIdToken, response.data.user);
    },
    [applySession]
  );

  const loginWithSession = useCallback(
    async (authToken: string, userData: User) => applySession(authToken, userData),
    [applySession]
  );

  // There is no server session or refresh token to revoke: the browser holds
  // only the Google ID token. Signing out drops it and every cached piece of
  // dashboard state, and stops Google from silently signing the user back in.
  // DashboardShell then redirects to "/".
  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    setWorkspaces([]);
    setActiveWorkspaceState(null);

    localStorage.removeItem(STORAGE_KEY_USER);
    localStorage.removeItem(STORAGE_KEY_TOKEN);
    localStorage.removeItem(STORAGE_KEY_ACTIVE_WS);
    try {
      googleLogout();
    } catch {
      /* Google script not loaded: nothing to clear */
    }
  }, []);

  // A 401 on an authenticated call means the token is no longer accepted.
  useEffect(() => setUnauthorizedHandler(logout), [logout]);

  // Sign out when the token expires while the page stays open.
  useEffect(() => {
    if (!token) return;
    const expiresAt = tokenExpiresAt(token);
    if (expiresAt === null) return;
    const delay = Math.max(0, expiresAt - EXPIRY_SKEW_MS - Date.now());
    const timer = window.setTimeout(logout, delay);
    return () => window.clearTimeout(timer);
  }, [token, logout]);

  const addWorkspace = useCallback((ws: Workspace) => {
    setWorkspaces((prev) =>
      prev.some((existing) => existing.id === ws.id)
        ? prev.map((existing) => (existing.id === ws.id ? ws : existing))
        : [...prev, ws]
    );
    setActiveWorkspaceState(ws);
    localStorage.setItem(STORAGE_KEY_ACTIVE_WS, JSON.stringify(ws));
  }, []);

  const updateWorkspaceInState = useCallback((ws: Workspace) => {
    setWorkspaces((prev) => prev.map((existing) => (existing.id === ws.id ? ws : existing)));
    setActiveWorkspaceState((current) => {
      if (current?.id === ws.id) {
        localStorage.setItem(STORAGE_KEY_ACTIVE_WS, JSON.stringify(ws));
        return ws;
      }
      return current;
    });
  }, []);

  const removeWorkspace = useCallback(
    (workspaceId: number) => {
      const next = workspaces.filter((existing) => existing.id !== workspaceId);
      setWorkspaces(next);
      setActiveWorkspaceState((current) => {
        if (current?.id !== workspaceId) return current;
        const fallback = next[0] ?? null;
        if (fallback) {
          localStorage.setItem(STORAGE_KEY_ACTIVE_WS, JSON.stringify(fallback));
        } else {
          localStorage.removeItem(STORAGE_KEY_ACTIVE_WS);
        }
        return fallback;
      });
    },
    [workspaces]
  );

  const setActiveWorkspace = useCallback((ws: Workspace) => {
    setActiveWorkspaceState(ws);
    localStorage.setItem(STORAGE_KEY_ACTIVE_WS, JSON.stringify(ws));
  }, []);

  const refreshWorkspaces = useCallback(async () => {
    if (token && user) {
      await fetchWorkspaces(token, user.id);
    }
  }, [token, user, fetchWorkspaces]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated: !!user && !!token,
      workspaces,
      activeWorkspace,
      isLoading,
      login,
      loginWithSession,
      logout,
      addWorkspace,
      updateWorkspaceInState,
      removeWorkspace,
      setActiveWorkspace,
      refreshWorkspaces
    }),
    [
      user,
      token,
      workspaces,
      activeWorkspace,
      isLoading,
      login,
      loginWithSession,
      logout,
      addWorkspace,
      updateWorkspaceInState,
      removeWorkspace,
      setActiveWorkspace,
      refreshWorkspaces
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// ─── Hook ────────────────────────────────────────────
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within <AuthProvider>");
  }
  return ctx;
}
