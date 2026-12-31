# madrileno-frontend

The reference frontend for the [madrileno](../madrileno) backend template: a
React SPA (with SSR as a working opt-in) built against the backend's
**generated oRPC contract** (baklava's `orpc` output), so the Scala routes are
the single source of truth and drift is a compile error.

Stack: Vite + React 19 + TypeScript (strict) + TanStack Query + oRPC
(`@orpc/openapi-client` + `@orpc/tanstack-query`) + zod + react-router +
react-hook-form + Temporal.
Tests: Vitest + Testing Library + MSW, plus a Playwright e2e smoke. UI is
shadcn/ui (Tailwind v4) with a themeable token palette and dark mode, and
externalized UI strings (English) via use-intl, ready for i18n.

## The contract loop (the whole point)

```
Scala router specs ──sbt test──────▶ target/baklava/views/client/orpc/src/*.ts
                                        │  pnpm run sync-contracts
                                        ▼
                              src/contracts/ (vendored, committed)
                                        │  typed clients + hooks
                                        ▼
                         pnpm run typecheck  ← fails on contract drift
```

Rename a field in a backend DTO, run its router spec
(`sbt --client "testOnly *<Name>RouterSpec"`) and `pnpm run sync-contracts`,
and `pnpm run typecheck` fails at the exact frontend call site. Any test run
regenerates the whole contract; only a fresh backend checkout needs
`sbt testFull` once. The contract is
committed, so CI and fresh clones need no backend checkout.

## Quick start

You need Node 24 (`nvm use` reads `.nvmrc`) and the backend running
([backend README](../madrileno)):

```bash
pnpm install
pnpm run dev          # SPA on http://localhost:5173, /v1 proxied to :9000
```

The Vite proxy makes API calls same-origin, so the backend needs **no CORS
config in dev**. Log in on `/login` (any email — the backend's dev auth), then
browse, bid, and watch the typed error envelope when a bid is too low.

Refreshing the contract after backend changes:

```bash
(cd ../madrileno && sbt testFull)   # regenerates target/baklava/views/client/orpc
pnpm run sync-contracts
pnpm run typecheck               # surfaces any drift as compile errors
```

Working on the backend and this app from the directory above both? Run
`./scripts/workspace.scala generate` in the backend: it reads this repo's
`.agents/workspace.md` and gives the assistant at the top the instructions,
skills and MCP servers of each repo (see the backend's [`workspace.md`](https://github.com/madrileno-dev/madrileno/blob/main/docs/workspace.md)).

## SPA by default, SSR when you want it

`pnpm run dev` / `pnpm run build` is a plain SPA — static files, any web server.
That's the default and the cheapest thing to operate.

The **SSR opt-in** (`server.js` + `src/app/entry-server.tsx`) server-renders
the _public_ pages — auction list and detail/bids — with TanStack Query
prefetch + dehydrate, streaming the HTML and hydrating on the client:

```bash
pnpm run dev:ssr                       # dev SSR (Vite middleware mode)
pnpm run build:ssr && pnpm run preview:ssr   # production SSR
curl -s localhost:5173 | grep card    # server-rendered auction HTML
```

Design notes:

- **Only unauthenticated routes render on the server.** Auth is a JWT in
  localStorage; the server never sees it, and doesn't need to — logged-in
  actions (bidding) are client-side interactions anyway. If you need
  authenticated SSR, switch to cookie-based sessions first.
- Components are **SSR-safe by construction**: no browser globals during
  render, data via TanStack Query, tokens behind an environment guard. Keep
  new code that way (CI builds the SSR bundle so regressions surface) and the
  SPA→SSR switch stays an afternoon of plumbing, not a rewrite.
- The SSR server (Express, `/healthz`, `Dockerfile`) is a second deployable.
  `API_BASE_URL` tells it where the backend is for server-side prefetch.

## Production

- **SPA**: `pnpm run build`, serve `dist/`. Set `VITE_API_BASE_URL` to the API
  origin at build time and add that frontend origin to the backend's
  `CORS_ALLOWED_ORIGINS`.
- **SSR**: `docker build .` (multi-stage, healthcheck on `/healthz`), run with
  `PORT` and `API_BASE_URL`. On SIGTERM the server stops taking connections at
  once (on Kubernetes, give the pod a `preStop` sleep of a few seconds so it
  leaves the Service endpoints first, and keep that sleep plus the drain under
  `terminationGracePeriodSeconds`), lets requests in flight finish and exits 0;
  whatever is still open after `SHUTDOWN_TIMEOUT_MS` (default 25000, under
  Kubernetes' 30 s grace period) is cut off and it exits 1. When you stop the
  whole stack, stop this server first and the API only after it has exited:
  otherwise a write the API committed can lose its response on the way back.
  Give each a stop timeout above its own drain, since Docker's default of 10 s
  is shorter than both (`docker stop --time 30 frontend`, then
  `docker stop --time 35 api` for the backend's 30 s `HTTP_SHUTDOWN_TIMEOUT`).
  With Compose, `depends_on: [api]` on this service makes `docker compose stop`
  and `down` stop it first; set `stop_grace_period` on both. It logs one line
  per request (method, path without the query, status, duration) to stdout.
  The production server forwards `/v1` to
  `API_BASE_URL` (same-origin for browsers, mirroring the dev proxy), so no
  CORS and no `VITE_API_BASE_URL` are needed unless you deliberately serve
  the API from a different origin.
- **Node version**: `.nvmrc` sets it for local work and CI. The `Dockerfile`'s
  `node:24-alpine` base is a separate copy, so bump the two together.

## PWA (installable + offline shell)

The app is an installable PWA via `vite-plugin-pwa` (Workbox). `pnpm run build`
and `build:ssr` emit `sw.js` + `manifest.webmanifest` into the client output;
the SSR bundle skips the service worker (it's a client artifact).

- **Install**: a web manifest (`vite.config.ts` → `VitePWA.manifest`),
  `display: standalone`, `theme-color`. Its `name`/`short_name` derive from
  `package.json`, so `init-project` renaming the package re-brands the installed
  app too — no separate manifest edit.
- **Icons**: `@vite-pwa/assets-generator` rasterizes `public/pwa-icon.svg` into
  the full PNG set at build time (`pwa-*.png`, `maskable-icon-512x512.png`,
  `apple-touch-icon-180x180.png`, `favicon.ico`) and injects the head links —
  so iOS home-screen/splash works, not just Chromium/Android. Icons are build
  output (not committed); regenerate after editing the source SVG with
  `pnpm run generate-pwa-assets`. (Needs `sharp`, allowed via
  `pnpm.onlyBuiltDependencies`.)
- **Offline**: Workbox precaches the built app shell (JS/CSS/HTML/fonts/icons)
  and falls back to `/index.html` for navigations, so an installed app opens
  offline and renders client-side from cache. **API responses are not cached**
  (`/v1` and `/healthz` are denylisted) — offline data is a deliberate follow-up.
- **Updates**: `registerType: 'prompt'` — a new build never activates behind the
  user's back. `src/app/registerPwa.ts` surfaces it as a sonner toast with a
  **Reload** action. The worker is registered from bundled app code, not an
  injected inline script, so the production nonce CSP needs no script exception
  (it only adds `worker-src`/`manifest-src 'self'`).
- **Dev**: the service worker stays off in `pnpm run dev` / `dev:ssr` — no
  stale-cache surprises against HMR; it ships only in a production build.

One follow-up if you go further: a **runtime-caching strategy** for the API if
you want true offline _data_ (TanStack Query already caches in memory; choosing
per-route Workbox strategies is the next step).

## Internationalization (i18n-ready, English-only)

UI text goes through [use-intl](https://next-intl.dev/docs/environments/core-library)
— a typed message dictionary, no codegen. It **ships English only, to match the
backend** (emails and other backend content are English); the machinery for
_selecting_ a language is deliberately absent — see the note below.

- **Messages** are plain JSON in `src/i18n/messages/en.json`, grouped by namespace.
  Render them with `useTranslations('namespace')` → `t('key', { param })`. Types come
  from `typeof en` (`src/i18n/use-intl.d.ts`), so a missing or misnamed key is a
  **compile error**. Externalizing strings now keeps the eventual jump to multiple
  languages mechanical.
- **One provider, one locale**: `LocaleProvider` wraps the app with use-intl's
  `IntlProvider` fixed to `en`. No language switcher, no cookie, no `Accept-Language`
  negotiation — with one language there's nothing to negotiate — and `<html lang="en">`
  is static. `init-project` prunes the demo's `auction` namespace.

### Adding languages later

When you do, **source the locale from the backend, not a browser cookie.** The
moment the backend emits localized content (emails, notifications), the user's
language becomes a user-record attribute the backend owns — so the frontend should
read it from the auth/user payload and change it through an API call, with
`Accept-Language` as a pre-login default at most. A frontend-only cookie would be
split-brain (e.g. a Spanish UI but English emails). That's why the cookie /
negotiation / switcher machinery is intentionally left out until the backend
supports a per-user language.

## Observability (opt-in)

OpenObserve RUM pairs with the backend's OpenObserve instance: set the
`VITE_OPENOBSERVE_RUM_*` variables (see `.env.sample`; client token from
OpenObserve → Ingestion) and sessions, replays, and browser errors land next
to the backend traces. Unset = the SDK never loads (it's a lazy chunk).

**Consent.** RUM and browser logs start with tracking consent `not-granted`:
nothing is sent until the visitor allows it, through a one-time prompt or the
footer's usage-data toggle (rendered only when RUM is configured). The choice
is stored in `localStorage`.

API calls carry a W3C `traceparent`, so the backend's spans join the
browser's trace, and the session is tagged with the signed-in user's id (the
backend's `app.user.id`; never the email), so one id finds both.

## Security

Deliberate tradeoffs — accept or change them before shipping:

- **Tokens in `localStorage`** (`src/features/auth/tokenStore.ts`): XSS-exposed
  by design, in exchange for being SSR-safe, CSRF-immune, and simple. Acceptable
  for low-to-moderate risk (the CSP below hardens XSS). For sensitive data, move
  to httpOnly/Secure/SameSite cookies (the `/v1` forwarder already passes
  `Set-Cookie` through) and add CSRF protection.
- **Content Security Policy** (production SSR): `script-src 'self' 'nonce-…'` — no
  `unsafe-inline` for scripts; the two inline scripts (pre-paint theme setter,
  dehydrated state) are authorized by a per-request nonce. Plus `object-src
'none'`, `frame-ancestors 'none'`, `form-action 'self'`, and `worker-src`/
  `manifest-src 'self'` for the installable PWA. Dev has no CSP (Vite
  HMR needs inline/eval); a static SPA deploy must set CSP at the CDN with the
  theme script's hash; enabling RUM needs its host in `connect-src`.
- **Other posture**: the dev login (`/v1/auth/dev`) is backend-gated by
  `DEV_AUTH_ENABLED` (keep it off in production); the SSR server sends
  `nosniff` + `Referrer-Policy`, strips hop-by-hop headers on the `/v1` forward,
  and never leaks stack traces to visitors.
- **Reporting**: disclose vulnerabilities privately to the maintainer.

## Conventions

- **Types from the contract**: `Awaited<ReturnType<ApiClient['<key>']['get']>>`
  — never hand-written DTOs. `JsonifiedClient` keeps them wire-true
  (timestamps are ISO strings, matching what actually crosses HTTP).
- **Errors are declared and typed end to end**: the generated contracts declare
  errors under the backend's stable Problem `type` codes (extracted from the
  captured examples), the link's `customErrorResponseBodyDecoder` lifts RFC
  9457 responses into defined `ORPCError`s under the same codes, and
  `isDefinedError` narrows to the declared union. UI dispatches on the code,
  never on display text.
- **Temporal, not Date**: ESLint bans the `Date` global everywhere except
  `src/api/datetime.ts`, the wire boundary that converts ISO strings to
  `Temporal`.
- **Feature folders**: `src/features/<name>/` holds vertical slices (api hooks,
  pages, state) — `auth` is one, `auctions` is the deletable demo. The shell
  (`src/app/`, `src/api/`, `src/observability/`) stays feature-free; `init-project`
  strips only the `auctions` feature, so `auth` survives.
- **Shared components**: they live in `src/components/`. Each file starts with a
  comment that says when to use it, and `COMPONENTS.md` collects those comments:
  coding agents read it before they write UI, and `check-agents` fails when it is
  out of date. `pnpm run dev` shows the components on `/dev/components`, which a
  production build leaves out; CI checks that page's accessibility in light and
  dark mode (`e2e/components.spec.ts`).
- **MSW handlers are typed against the contract** — the frontend's echo of the
  backend's router specs.

## Starting a real project

```bash
node scripts/init-project.mjs my-project
```

Deletes the auction demo (`src/features/auctions/` + every
`frontend:auction-block-*` marker block), leaving a runnable shell: login,
typed client, routing, tests, SSR opt-in. After running the backend's own
`init-project.scala`, regenerate + resync the contract.

Your colors go into `src/styles/tailwind.css`. The backend's e-mails can't read
them and have a copy in `EmailLayout.scala`
([mailer](https://github.com/madrileno-dev/madrileno/blob/main/docs/mailer.md)):
change both.

## Updating from the template

`init-project` writes `.madrileno-ref`: the template (`repo=`) and the commit up
to which you have looked at its changes (`ref=`), at first the one you started
from. Commit it. The template keeps changing, and the backend's
[updating-from-upstream guide](https://github.com/madrileno-dev/madrileno/blob/main/docs/updating-from-upstream.md)
says how those changes come over, one commit at a time. Its script merges them
into this app too, run from the backend:

```bash
git clone https://github.com/madrileno-dev/madrileno-frontend ../madrileno-frontend-template
./scripts/port-template.scala ../my-project-frontend ../madrileno-frontend-template <commit> scripts/ src/api/ src/lib/
```

- **Merge** `scripts/`, `src/api/`, `src/lib/`, their tests and the configuration.
- **Port screens and components by hand.** Yours differ from the template's on
  purpose, so compare what they do, not the files: where the focus goes, what a
  screen reader announces, contrast in both themes, and what shows while
  something loads, fails or is out of date.
- **Generate again**, never merge: the contract (`sync-contracts`) and
  `COMPONENTS.md` (`list-components`).

## Scripts

| Script                                   | What                                                                                                       |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `dev` / `build` / `preview`              | SPA (default)                                                                                              |
| `dev:ssr` / `build:ssr` / `preview:ssr`  | SSR opt-in                                                                                                 |
| `typecheck` / `lint` / `format` / `test` | the gate (all run in CI)                                                                                   |
| `e2e` / `e2e:prod`                       | Playwright vs the dev / built production SSR server (`auctions.spec.ts` needs the live backend; not in CI) |
| `smoke:docker`                           | build + run the SSR image, verify healthz, SSR HTML and the container healthcheck                          |
| `sync-contracts`                         | vendor the backend-generated contract                                                                      |
| `list-components`                        | write `COMPONENTS.md` from the comments in `src/components/`                                               |
| `check-agents`                           | check the agent skills, `.agents/workspace.md`, the `.claude/skills` link and `COMPONENTS.md`              |
| `generate-pwa-assets`                    | rasterize `public/pwa-icon.svg` into the PWA icon PNGs (also runs in `build`)                              |
| `init-project`                           | strip the demo for a fresh project                                                                         |

## License

The template is licensed under [Apache-2.0](LICENSE), but projects generated from it are unencumbered: you may relicense the code created via `scripts/init-project.mjs` under any terms, with no attribution required. The init script removes the LICENSE file (and this section) so you can add a license of your own choosing.
