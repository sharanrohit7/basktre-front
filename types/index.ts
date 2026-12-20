// ─── Status ──────────────────────────────────────────

/**
 * Lifecycle status of users, workspaces, memberships and API keys. Mirrors
 * the router's constants.Status. A deleted row (revoked key, deleted
 * workspace) is inactive and is no longer returned by the API.
 */
export const RecordStatus = {
  Active: "active",
  Inactive: "inactive"
} as const;

export type RecordStatus = (typeof RecordStatus)[keyof typeof RecordStatus];

// ─── Auth ────────────────────────────────────────────

export interface User {
  id: number;
  email: string;
  name: string | null;
  google_id: string | null;
  status: RecordStatus;
  email_verified_at?: string | null;
}

export interface GoogleLoginResponse {
  success: boolean;
  data: {
    user: User;
  };
}

export interface SendEmailOTPResponse {
  success: boolean;
  data: {
    expires_in_seconds: number;
    resend_after_seconds: number;
  };
}

export interface SessionAuthResponse {
  success: boolean;
  data: {
    user: User;
    is_new_user: boolean;
    token: string;
    token_type: "Bearer";
    expires_at: string;
  };
}

export type VerifyEmailOTPResponse = SessionAuthResponse;
export type GitHubExchangeResponse = SessionAuthResponse;

export interface AuthState {
  user: User | null;
  token: string | null; // Google ID token or gateway-issued session JWT
  isAuthenticated: boolean;
}

// ─── Workspace ───────────────────────────────────────

export type InferenceMode = "managed" | "byok";

export interface Workspace {
  id: number;
  workspace_code: string;
  name: string;
  status: RecordStatus;
  inference_mode?: InferenceMode;
}

export interface CreateWorkspaceResponse {
  success: boolean;
  data: {
    workspace: Workspace;
  };
}

export interface BYOKCredential {
  credential_id: number;
  provider: string;
  name?: string;
  key_suffix: string;
  /** 1 is tried first; inference falls through the provider's keys in order. */
  priority: number;
  is_active: boolean;
  created_at?: string;
}

export interface BYOKCredentialsResponse {
  success: boolean;
  data: {
    credentials: BYOKCredential[];
  };
}

export interface BYOKCredentialResponse {
  success: boolean;
  data: {
    credential: BYOKCredential;
  };
}

export interface ReorderBYOKCredentialsResponse {
  success: boolean;
  data: {
    credentials: BYOKCredential[];
  };
}

// ─── Workspace models (GET /workspace/:id/models) ────

export interface WorkspaceModel {
  tag: string;
  name: string;
  provider: string;
  type: string;
  available: boolean;
  unavailable_reason?: string;
}

export interface ProviderModels {
  provider: string;
  models: WorkspaceModel[];
}

export interface WorkspaceModelsResponse {
  success: boolean;
  data: {
    inference_mode: InferenceMode;
    providers: ProviderModels[];
  };
}

// ─── Navigation (GET /workspace/:id/navigation) ──────

export interface NavigationItem {
  key: string;
  label: string;
  href: string;
  icon: string;
  section: string;
  sort_order: number;
}

export interface NavigationResponse {
  success: boolean;
  data: {
    workspace_id: number;
    inference_mode: InferenceMode;
    role: string;
    items: NavigationItem[];
  };
}

export interface WorkspaceFallback {
  primary_model: string;
  fallback_models: string[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface WorkspaceFallbacksResponse {
  success: boolean;
  data: {
    fallbacks: WorkspaceFallback[];
  };
}

export interface PutFallbackRequest {
  fallback_models: string[];
  is_active?: boolean;
}

export interface PutFallbackResponse {
  success: boolean;
  data: {
    fallback: WorkspaceFallback;
    warnings?: string[];
  };
}

export interface ProviderModelOption {
  id: string;
  name: string;
  provider?: string;
  context_limit?: number;
  type?: string;
  is_tools_supported?: boolean;
}

export interface ModelsByProvidersResponse {
  success: boolean;
  data: {
    provider_tags: string[];
    models: ProviderModelOption[];
  };
}

// ─── API Keys ────────────────────────────────────────

export interface ApiKeyResponse {
  success: boolean;
  data: {
    token: string;
  };
}

export interface ApiKey {
  id: number;
  workspace_id: number;
  key_name: string;
  prefix: string;
  status: RecordStatus;
  last_used_at?: string | null;
  created_at: string;
}

export interface ApiKeyListResponse {
  success: boolean;
  data: {
    api_keys: ApiKey[];
  };
}

export interface ApiKeyDeleteResponse {
  success: boolean;
  message?: string;
}

// ─── Providers ───────────────────────────────────────

export interface Provider {
  name: string;
  tag: string;
  input_cost_per_1m: number;
  output_cost_per_1m: number;
  is_tools_supported?: boolean;
  capabilities?: Record<string, unknown>;
}

export interface ProvidersResponse {
  success: boolean;
  data: Provider[];
}

// ─── Toast ───────────────────────────────────────────

export type ToastType = "success" | "error" | "info";

export interface Toast {
  id: string;
  type: ToastType;
  message: string;
}

// ─── Analytics & Usage ───────────────────────────────

export interface WorkspaceUsage {
  id: number;
  created_at: string;
  input_tokens: number;
  output_tokens: number;
  total_tokens: number;
  model_tag: string;
  cost: number;
  status: string;
}

export interface DailyUsage {
  date: string;
  prompt_tokens: number;
  completion_tokens: number;
  total_cost: number;
}

// ─── Wallet & Transactions ───────────────────────────

export interface WorkspaceWallet {
  id: number;
  workspace_id: number;
  balance: number;
  currency: string;
  credit_limit: number;
  status: string;
}

export interface WalletTransaction {
  id: number;
  wallet_id?: number;
  amount: number;
  transaction_type: string;
  reference_type?: string;
  reference_id: string;
  balance_before?: number | null;
  balance_after?: number | null;
  description?: string;
  created_at: string;
}

// ─── Per-key usage (GET /dashboard/workspace/:id/usage/by-key) ─

export type UsageKeyType = "api_key" | "byok_credential";

export interface KeyUsageTotals {
  requests: number;
  success_requests: number;
  error_requests: number;
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
  total_cost: number;
  avg_latency_ms: number;
  last_used_at: string | null;
}

export interface KeyUsageResponse {
  success: boolean;
  data: {
    key_type: UsageKeyType;
    key_id: number;
    days: number;
    totals: KeyUsageTotals;
    daily: DailyUsage[];
  };
}

export interface WorkspaceListResponse {
  success: boolean;
  data: {
    workspaces: Workspace[];
  };
}

export interface WorkspaceUsageResponse {
  success: boolean;
  data: {
    usage: WorkspaceUsage[];
  };
}

export interface DailyUsageResponse {
  success: boolean;
  data: {
    daily_usage: DailyUsage[];
  };
}

export interface WalletResponse {
  success: boolean;
  data: {
    wallet: WorkspaceWallet;
  };
}

export interface TransactionsResponse {
  success: boolean;
  data: {
    transactions: WalletTransaction[];
  };
}

// ─── Billing (INR top-ups) ───────────────────────────

export interface FxRate {
  base_currency: "USD";
  quote_currency: "INR";
  /** INR per USD before spread, decimal string e.g. "85.000000". */
  rate: string;
  /** Spread in basis points; 200 = 2%. */
  spread_bps: number;
  /** INR per USD after spread, e.g. "86.700000". Use this for "≈ ₹" display. */
  effective_rate: string;
  /** ISO time. */
  as_of: string;
}

export interface FxRateResponse {
  success: boolean;
  data: {
    fx_rate: FxRate | null;
  };
}

export interface BillingDefaults {
  phone?: string;
  billing_name?: string;
  billing_state_code?: string;
  gstin?: string;
}

export interface TopupQuote {
  currency: "INR";
  amount_inr: number;
  /** Rupees as decimal strings, e.g. "1000.00". */
  credit_amount: string;
  platform_fee: string;
  platform_fee_bps?: number;
  taxable_amount: string;
  gst_amount: string;
  total_amount: string;
  gst_rate_bps: number;
  fx_rate: string;
  fx_spread_bps: number;
  effective_rate: string;
  /** USD credited to the wallet, e.g. "11.534025". */
  credit_usd: string;
  rate_as_of: string;
  min_amount_inr: number;
  max_amount_inr: number;
  billing_defaults: BillingDefaults;
}

export interface TopupQuoteResponse {
  success: boolean;
  data: {
    quote: TopupQuote;
  };
}

export interface CreateTopupRequest {
  amount_inr: number;
  phone?: string;
  billing_name: string;
  billing_state_code: string;
  gstin?: string;
}

export type TopupStatus = "pending" | "credited" | "expired" | "failed" | "review";

export interface Topup {
  order_id: string;
  status: TopupStatus;
  currency: string;
  credit_amount: string;
  platform_fee: string;
  taxable_amount: string;
  gst_amount: string;
  total_amount: string;
  fx_rate: string;
  fx_spread_bps: number;
  credit_usd: string;
  expires_at: string;
  created_at: string;
  paid_at?: string;
  credited_at?: string;
}

export interface CreateTopupResponse {
  success: boolean;
  data: {
    topup: Topup;
    payment_session_id: string;
    mode: "sandbox" | "production";
  };
}

export interface TopupResponse {
  success: boolean;
  data: {
    topup: Topup;
  };
}
