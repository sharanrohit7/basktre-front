import { env } from "@/config/env";
import type {
  GoogleLoginResponse,
  SendEmailOTPResponse,
  VerifyEmailOTPResponse,
  GitHubExchangeResponse,
  CreateWorkspaceResponse,
  InferenceMode,
  ApiKeyResponse,
  ApiKeyListResponse,
  ApiKeyDeleteResponse,
  ProvidersResponse,
  WorkspaceListResponse,
  WorkspaceUsageResponse,
  DailyUsageResponse,
  TransactionsResponse,
  WalletResponse,
  BYOKCredentialsResponse,
  BYOKCredentialResponse,
  WorkspaceFallbacksResponse,
  PutFallbackRequest,
  PutFallbackResponse,
  ModelsByProvidersResponse,
  ReorderBYOKCredentialsResponse,
  WorkspaceModelsResponse,
  NavigationResponse,
  KeyUsageResponse,
  UsageKeyType,
  FxRateResponse,
  TopupQuoteResponse,
  CreateTopupRequest,
  CreateTopupResponse,
  TopupResponse
} from "@/types";

export class ApiError extends Error {
  status: number;
  code?: string;
  retryAfterSeconds?: number;

  constructor(message: string, status: number, code?: string, retryAfterSeconds?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

function parseRetryAfter(header: string | null): number | undefined {
  if (!header) return undefined;
  const trimmed = header.trim();
  if (!/^\d+$/.test(trimmed)) return undefined;
  const seconds = Number(trimmed);
  return Number.isSafeInteger(seconds) && seconds > 0 ? seconds : undefined;
}

export function isForbiddenError(err: unknown): boolean {
  return err instanceof ApiError && err.status === 403;
}

export function formatMutationError(err: unknown, fallback: string): string {
  if (err instanceof ApiError) {
    if (err.status === 403) {
      return err.message;
    }
    return err.message || fallback;
  }
  return err instanceof Error && err.message ? err.message : fallback;
}

// ─── Expired-session handling ────────────────────────

type UnauthorizedHandler = () => void;
let unauthorizedHandler: UnauthorizedHandler | null = null;

/**
 * Registers what to do when an authenticated request comes back 401 (the
 * Google ID token expired or was rejected). AuthProvider signs the user out.
 * Returns a function that removes the handler.
 */
export function setUnauthorizedHandler(handler: UnauthorizedHandler | null): () => void {
  unauthorizedHandler = handler;
  return () => {
    if (unauthorizedHandler === handler) unauthorizedHandler = null;
  };
}

function sentAuthorization(options: RequestInit): boolean {
  const headers = options.headers;
  if (!headers) return false;
  if (headers instanceof Headers) return headers.has("Authorization");
  if (Array.isArray(headers)) return headers.some(([name]) => name.toLowerCase() === "authorization");
  return Object.keys(headers).some((name) => name.toLowerCase() === "authorization");
}

/** Resolve at call time so NEXT_PUBLIC_* is inlined correctly in the client bundle. */
function apiBaseUrl(): string {
  if (typeof window !== "undefined") {
    return process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1";
  }
  return env.apiBaseUrl;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const base = apiBaseUrl().replace(/\/$/, "");
  const url = `${base}${path.startsWith("/") ? path : `/${path}`}`;

  if (process.env.NODE_ENV === "development" && typeof window !== "undefined") {
    console.debug("[basktre:api] fetch", options.method ?? "GET", url);
  }

  const response = await fetch(url, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    if (process.env.NODE_ENV === "development" && typeof window !== "undefined") {
      console.debug("[basktre:api] error", response.status, error);
    }
    if (response.status === 401 && sentAuthorization(options) && unauthorizedHandler) {
      unauthorizedHandler();
    }
    const rawMessage: string | undefined = error?.error?.message ?? error?.message;
    const code: string | undefined = error?.error?.code ?? error?.code;
    let message = rawMessage ?? `Request failed: ${response.status}`;
    if (response.status === 403) {
      if (!rawMessage || /^forbidden$/i.test(rawMessage.trim())) {
        message = "Permission denied: workspace owner or admin access is required.";
      } else if (!/owner|admin/i.test(rawMessage)) {
        message = `Permission denied (owner or admin required): ${rawMessage}`;
      }
    }
    throw new ApiError(message, response.status, code, parseRetryAfter(response.headers.get("retry-after")));
  }

  return response.json();
}

// ─── Auth ────────────────────────────────────────────

export async function googleLogin(googleIdToken: string): Promise<GoogleLoginResponse> {
  return request<GoogleLoginResponse>("/auth/google-login", {
    method: "POST",
    headers: { Authorization: `Bearer ${googleIdToken}` }
  });
}

export async function sendEmailOTP(email: string): Promise<SendEmailOTPResponse> {
  return request<SendEmailOTPResponse>("/auth/email/send-otp", {
    method: "POST",
    body: JSON.stringify({ email })
  });
}

export async function verifyEmailOTP(
  email: string,
  otp: string,
  name?: string
): Promise<VerifyEmailOTPResponse> {
  const payload: { email: string; otp: string; name?: string } = { email, otp };
  if (name && name.trim()) {
    payload.name = name.trim();
  }
  return request<VerifyEmailOTPResponse>("/auth/email/verify-otp", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export async function exchangeGitHubCode(
  code: string,
  state: string
): Promise<GitHubExchangeResponse> {
  return request<GitHubExchangeResponse>("/auth/github/exchange", {
    method: "POST",
    body: JSON.stringify({ code, state })
  });
}

// ─── Providers ───────────────────────────────────────

export async function listProviders(): Promise<ProvidersResponse> {
  return request<ProvidersResponse>("/providers", { method: "GET" });
}

// ─── Workspace ───────────────────────────────────────

export async function createWorkspace(
  token: string,
  workspaceCode: string,
  workspaceName: string,
  inferenceMode: InferenceMode = "managed"
): Promise<CreateWorkspaceResponse> {
  return request<CreateWorkspaceResponse>("/workspace", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      workspace_code: workspaceCode,
      workspace_name: workspaceName,
      inference_mode: inferenceMode
    })
  });
}

// ─── API Keys ────────────────────────────────────────

export async function createApiKey(
  token: string,
  workspaceId: number,
  name: string
): Promise<ApiKeyResponse> {
  return request<ApiKeyResponse>(`/workspace/${workspaceId}/api-key`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({ name })
  });
}

export async function getApiKeys(
  token: string,
  workspaceId: number
): Promise<ApiKeyListResponse> {
  return request<ApiKeyListResponse>(`/workspace/${workspaceId}/api-key`, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` }
  });
}

export async function revokeApiKey(
  token: string,
  workspaceId: number,
  keyId: number
): Promise<ApiKeyDeleteResponse> {
  return request<ApiKeyDeleteResponse>(`/workspace/${workspaceId}/api-key/${keyId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` }
  });
}

// ─── Workspace Expanded ──────────────────────────────

export async function getWorkspacesByUser(token: string, userId: number): Promise<WorkspaceListResponse> {
  return request<WorkspaceListResponse>(`/workspace/user/${userId}`, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` }
  });
}

export async function updateWorkspace(
  token: string,
  workspaceId: number,
  updates: { workspace_name?: string; rate_limit_per_min?: number; monthly_token_limit?: number }
): Promise<{ success: boolean }> {
  return request<{ success: boolean }>(`/workspace/${workspaceId}`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify({
      workspace_name: updates.workspace_name,
      rate_limit_per_min: updates.rate_limit_per_min,
      monthly_token_limit: updates.monthly_token_limit
    })
  });
}

// ─── BYOK Credentials ───────────────────────────────

export async function getBYOKCredentials(token: string, workspaceId: number): Promise<BYOKCredentialsResponse> {
  return request<BYOKCredentialsResponse>(`/workspace/${workspaceId}/byok/credentials`, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` }
  });
}

/** Adds another key for the provider; the provider's existing keys stay. */
export async function addBYOKCredential(
  token: string,
  workspaceId: number,
  provider: string,
  apiKey: string,
  name?: string
): Promise<BYOKCredentialResponse> {
  return request<BYOKCredentialResponse>(
    `/workspace/${workspaceId}/byok/credentials/${encodeURIComponent(provider)}`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ api_key: apiKey, name: name || undefined })
    }
  );
}

/** Permanently deletes one stored provider key. */
export async function deleteBYOKCredential(
  token: string,
  workspaceId: number,
  provider: string,
  credentialId: number
): Promise<void> {
  await request(
    `/workspace/${workspaceId}/byok/credentials/${encodeURIComponent(provider)}/${credentialId}`,
    {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` }
    }
  );
}

/** Sets the order the provider's keys are tried in (first = priority 1). */
export async function reorderBYOKCredentials(
  token: string,
  workspaceId: number,
  provider: string,
  credentialIds: number[]
): Promise<ReorderBYOKCredentialsResponse> {
  return request<ReorderBYOKCredentialsResponse>(
    `/workspace/${workspaceId}/byok/credentials/${encodeURIComponent(provider)}/order`,
    {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ credential_ids: credentialIds })
    }
  );
}

// ─── Workspace models & navigation ───────────────────

/** Models the workspace can use, grouped by provider (managed pricing / BYOK keys applied). */
export async function getWorkspaceModels(token: string, workspaceId: number): Promise<WorkspaceModelsResponse> {
  return request<WorkspaceModelsResponse>(`/workspace/${workspaceId}/models`, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` }
  });
}

/** Sidebar items for the workspace, from the backend's navigation table. */
export async function getNavigation(token: string, workspaceId: number): Promise<NavigationResponse> {
  return request<NavigationResponse>(`/workspace/${workspaceId}/navigation`, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` }
  });
}

export async function getModelsByProviders(
  token: string,
  providerTags: string[]
): Promise<ModelsByProvidersResponse> {
  const tags = Array.from(
    new Set(providerTags.map((tag) => tag.trim().toLowerCase()).filter(Boolean))
  );
  const query = new URLSearchParams({ provider_tags: tags.join(",") });
  return request<ModelsByProvidersResponse>(`/models/by-providers?${query.toString()}`, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` }
  });
}

// ─── Workspace Fallbacks ─────────────────────────────

export async function listFallbacks(
  token: string,
  workspaceId: number
): Promise<WorkspaceFallbacksResponse> {
  return request<WorkspaceFallbacksResponse>(`/workspace/${workspaceId}/fallbacks`, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` }
  });
}

export async function putFallback(
  token: string,
  workspaceId: number,
  primaryModelTag: string,
  payload: PutFallbackRequest
): Promise<PutFallbackResponse> {
  return request<PutFallbackResponse>(
    `/workspace/${workspaceId}/fallbacks/${encodeURIComponent(primaryModelTag)}`,
    {
      method: "PUT",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify(payload)
    }
  );
}

export async function deleteFallback(
  token: string,
  workspaceId: number,
  primaryModelTag: string
): Promise<{ success: boolean; message?: string }> {
  return request<{ success: boolean; message?: string }>(
    `/workspace/${workspaceId}/fallbacks/${encodeURIComponent(primaryModelTag)}`,
    {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` }
    }
  );
}

export async function deleteWorkspace(token: string, workspaceId: number): Promise<{ success: boolean }> {
  return request<{ success: boolean }>(`/workspace/${workspaceId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` }
  });
}

// ─── Analytics & Usage ───────────────────────────────

export async function getWorkspaceUsage(token: string, workspaceId: number): Promise<WorkspaceUsageResponse> {
  return request<WorkspaceUsageResponse>(`/dashboard/workspace/${workspaceId}/usage`, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` }
  });
}

export async function getDailyUsage(token: string, workspaceId: number): Promise<DailyUsageResponse> {
  return request<DailyUsageResponse>(`/dashboard/workspace/${workspaceId}/usage/daily`, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` }
  });
}

export async function getWalletTransactions(token: string, workspaceId: number): Promise<TransactionsResponse> {
  return request<TransactionsResponse>(`/dashboard/workspace/${workspaceId}/transactions`, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` }
  });
}

/** Usage of one gateway API key or BYOK credential over the last `days` days. */
export async function getKeyUsage(
  token: string,
  workspaceId: number,
  keyType: UsageKeyType,
  keyId: number,
  days = 30
): Promise<KeyUsageResponse> {
  const query = new URLSearchParams({
    [keyType === "api_key" ? "api_key_id" : "byok_credential_id"]: String(keyId),
    days: String(days)
  });
  return request<KeyUsageResponse>(`/dashboard/workspace/${workspaceId}/usage/by-key?${query.toString()}`, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` }
  });
}

// ─── Wallet ──────────────────────────────────────────

export async function getWallet(token: string, workspaceId: number): Promise<WalletResponse> {
  return request<WalletResponse>(`/wallet/${workspaceId}`, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` }
  });
}

// ─── Billing ─────────────────────────────────────────

export async function getFxRate(token: string, workspaceId: number): Promise<FxRateResponse> {
  return request<FxRateResponse>(`/billing/${workspaceId}/fx-rate`, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` }
  });
}

export async function quoteTopup(
  token: string,
  workspaceId: number,
  amountInr: number
): Promise<TopupQuoteResponse> {
  const query = new URLSearchParams({ amount_inr: String(amountInr) });
  return request<TopupQuoteResponse>(`/billing/${workspaceId}/topups/quote?${query.toString()}`, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` }
  });
}

export async function createTopup(
  token: string,
  workspaceId: number,
  body: CreateTopupRequest
): Promise<CreateTopupResponse> {
  return request<CreateTopupResponse>(`/billing/${workspaceId}/topups`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: JSON.stringify(body)
  });
}

export async function getTopup(token: string, workspaceId: number, orderId: string): Promise<TopupResponse> {
  return request<TopupResponse>(`/billing/${workspaceId}/topups/${encodeURIComponent(orderId)}`, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` }
  });
}
