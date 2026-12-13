# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Basktre frontend: marketing site + authenticated dashboard for an LLM router / unified AI API gateway. Next.js 14 App Router, React 18, TypeScript (strict), Tailwind 3 (utilities with arbitrary values on CSS tokens — see Styling). The actual business logic lives in a separate Go API gateway; this app is a UI plus a thin BFF proxy in front of it. Deployed on Vercel (`main` → production, `dev` → preview).

## Commands

```bash
npm run dev        # next dev on :3000
npm run dev:clean  # rm -rf .next then dev (use when the .next cache gets stale)
npm run build      # production build (also does type-checking)
npm run lint       # next lint (next/core-web-vitals)
npx tsc --noEmit   # type-check only
```

There is no test suite. Verify changes with `npm run build` / `npm run lint`.

## Environment

Copy `.env.example` to `.env.local`. Key variables:
- `NEXT_PUBLIC_API_BASE_URL` — base used by the browser; normally `/api/v1` (same origin, hits this app's route handlers).
- `INTERNAL_API_ORIGIN` + `INTERNAL_API_PREFIX` — server-only target of the Go gateway (e.g. `http://localhost:3001` + `/api/v1`; when unset, `buildUpstreamUrl()` falls back to `http://localhost:8082` + `/api/v1`). Split so the version prefix can change independently of the host.
- `NEXT_PUBLIC_GOOGLE_CLIENT_ID` — Google OAuth (sign-in is Google-only).

## Architecture

### Request flow (BFF proxy)
Browser → `lib/api.ts` → `/api/v1/...` route handlers in `app/api/v1/**` → `buildUpstreamUrl()` (`lib/server/upstream.ts`) → Go gateway.

- The browser never talks to the Go API directly. Every backend endpoint the UI uses needs a matching route handler under `app/api/v1/`, mirroring the upstream path.
- Route handlers are pass-throughs: forward the `Authorization` header, return upstream status/body/content-type unchanged, return `502` with a `{ message }` body if the fetch throws, and use `cache: "no-store"` / `dynamic = "force-dynamic"`. Most are hand-written per resource; `dashboard/[...path]` and `wallet/[...path]` are catch-all proxies.
- For a new authenticated route, use `proxyAuthenticated(request, upstreamPath, failureMessage)` from `lib/server/proxy.ts` instead of hand-writing the fetch. It returns `401` itself when there is no `Authorization` header (the gateway is not called), sends a JSON body only for methods other than GET, HEAD and DELETE, and returns `502` with `{ message: failureMessage }` if the fetch throws.
- Dynamic route `params` are typed and awaited as a `Promise` (`{ params }: { params: Promise<{ id: string }> }`) — keep this pattern.
- Adding an endpoint usually means: types in `types/index.ts` → client function in `lib/api.ts` → route handler in `app/api/v1/...`.

### Client API layer (`lib/api.ts`)
Single `request<T>()` helper; every authenticated function takes the bearer `token` explicitly (`listProviders()` is public; `googleLogin()` takes the Google ID token). Any 401 on an authenticated call runs the handler registered with `setUnauthorizedHandler`, which logs the user out. Non-2xx responses throw `ApiError(message, status, code)`, reading `error.error.message` or `error.message`. 403s are rewritten into "owner or admin required" messages — use `isForbiddenError()` / `formatMutationError()` in UI code rather than re-deriving error text.

### Auth & workspace state (`lib/auth.tsx`)
`AuthProvider` (mounted in `app/providers.tsx` with `ToastProvider`; `GoogleOAuthProvider` wraps only `components/ui/GoogleSignInButton.tsx`) is the client-side source of truth: user, token, `workspaces`, and `activeWorkspace`. Login sends the Google ID token to `/auth/google-login` to get the user record; that same ID token is then stored and sent as the bearer token on every call, and a stored token that has expired is dropped on load; user/token/active workspace persist in `localStorage` (`basktre_user`, `basktre_token`, `basktre_active_workspace`). After hydration it refetches workspaces and restores the stored active workspace if still present, else picks the first. Dashboard pages read `token` + `activeWorkspace` from `useAuth()` and scope all calls by workspace id. Use the provider's mutators (`addWorkspace`, `updateWorkspaceInState`, `removeWorkspace`, `setActiveWorkspace`, `refreshWorkspaces`) rather than local copies.

### Routing layout
- `app/(public)/` — marketing/SEO pages with PromoBar + Navbar + Footer. Server components fetch the model catalog via `lib/server/pricing.ts` (`getProviders()`, revalidated hourly, `server-only`): the home page, `llm-api-pricing` and `llm-api-cost-calculator`. The SEO landing pages (those two plus `llm-router`, `unified-llm-api`, `openrouter-alternative`, `privacy/no-logging`) render through `components/seo/SeoPage`.
- `app/dashboard/` — client-side, guarded by `DashboardShell` (redirects to `/` when unauthenticated), sidebar layout, `noindex`. Pages: overview/usage, api-keys (gateway keys), provider-keys (BYOK provider credentials), wallet, settings (workspace config and model fallbacks; in a BYOK workspace it links to provider-keys).
- The sidebar and the set of reachable dashboard pages come from the backend: `lib/navigation.tsx` loads `GET /workspace/:id/navigation` (the backend's `navigation_items`). `DashboardShell` wraps pages in `NavigationGuard`, which redirects to `/dashboard` from any page not covered by that list once it has loaded (`/dashboard` itself is always allowed). A new dashboard page therefore also needs a backend navigation entry, or users are sent away from it.
- `app/sitemap.ts`, `robots.ts`, `opengraph-image.tsx`, `icon.tsx`, `apple-icon.tsx` — update the sitemap when adding public pages.

### Shared logic
- `lib/pricing.ts` — isomorphic: validates/normalizes the `/providers` payload (`normalizeProviders`), price formatting, cost estimation (`estimateCost`: total = usage / 0.96, i.e. the 4% fee is taken from the amount topped up, not added on top of usage), brand detection from model tags.
- `types/index.ts` — all API request/response types.

## Styling

Design tokens are CSS custom properties in `app/globals.css`: surfaces and text (`--bg`, `--surface`, `--surface-sunken`, `--text`, `--text-2/3`, `--border`, `--ink`), brand violet (`--accent`, `--accent-light`, `--accent-border`), semantic colours (`--success`, `--warn`, `--danger`, each with `-light` and `-border` variants), shape (`--radius-sm/md/lg`, `--shadow-sm/md/lg/xl`), the light sidebar (`--sidebar-*`), and one colour per model provider (`--p-openai`, `--p-anthropic`, `--p-google`, `--p-meta`, `--p-deepseek`, `--p-qwen`, `--p-other`). Use the tokens, not hard-coded colors. Violet marks tools, agents and focus; graphite (`--ink`, `--ink-hover`) is the primary button colour.

Components use Tailwind utilities with arbitrary values pointing at the tokens (`text-[var(--text-2)]`, `border-[var(--border)]`); the dashboard also uses inline `style={{ ... }}` objects with the same variables. The Tailwind theme only maps `font-sans` and `font-mono` to the font variables. Shared classes in `globals.css`: `.font-display` (headings), `.section`, `.btn-primary/secondary/accent/danger`, `.provider-line` (the small coloured bar beside a model), `.receipt` (torn-paper edges), `.seo-content` (prose on SEO pages), `.spinner`, `.skeleton`.

Provider colours: always get them from `providerColor(tag)` or `brandColor(brand)` in `lib/pricing.ts`, so a provider looks the same in tables, pickers and charts. Chart.js cannot read CSS variables, so `UsageDashboard` resolves them with its `cssVar()` helper. To add a provider, update all three: the `--p-*` token, `providerBrand()` and `BRAND_COLOR` in `lib/pricing.ts`.

Fonts: Instrument Sans (`--font-sans`, applied on `<body>` via `font-sans`) and JetBrains Mono (`--font-mono`, for code, model tags and figures), loaded in `app/layout.tsx`. In Tailwind a bare `font-[var(--x)]` compiles to `font-weight`, not `font-family`: use `font-sans` / `font-mono`, `font-[family-name:var(--x)]`, or `fontFamily` inline.

Also, `@/*` maps to the repo root (`@/lib/api`, `@/components/...`).
