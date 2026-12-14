# Architecture Audit — Goji Labs Website Replica

**Document type:** Phase 1 architectural audit (read-only)
**Repository:** `goji-labs-clone` (`/home/haider/gojilabs_replica`)
**Audited commit:** `75e0fba` — *refactor: organize backend into domain modules, add CI*
**Audit date:** 2026-12-14
**Constraint:** No application code was changed while producing this document.

---

## 1. Executive summary

This is a healthy, single-purpose marketing site with two real dynamic capabilities: **public form submission** and **an optional AI-assisted site assistant ("Phil")**, plus **Managed Better Auth accounts**. It is a small monorepo (npm workspaces) with a Next.js 16 App Router frontend and a TypeScript backend package that the frontend imports directly and Next transpiles.

**Overall verdict:** the architecture is *appropriate for the product's size* and does not need a re-architecture. The route-group organization is idiomatic, the auth flow validates sessions server-side on every private request, and the backend was recently split into domain modules. The remaining problems are **localized**, not structural: duplicated HTTP helpers, a few oversized modules, no automated tests, inconsistent Node versioning, and a very large committed media payload.

**Highest-value, lowest-risk improvements** are: (1) add a test baseline, (2) extract shared HTTP helpers (`origin`/`CORS`-style checks and no-store headers) that are currently duplicated three ways, (3) split the form handler that mixes HTTP concerns with validation and persistence, and (4) standardize the Node version. The one genuinely risky item — moving ~390 MB of media out of `frontend/public/` — should be a separate, reversible project.

**No circular dependencies were found** in either workspace.

---

## 2. Scope and method

Inspected:

- Root: `README.md`, `AGENTS.md`, `package.json`, `package-lock.json`, `vercel.json`, `eslint.config.mjs`, `.gitignore`, `.github/`
- Docs: `docs/architecture.md`, `docs/JIRA_AUTOMATION_SETUP.md`
- Frontend: `frontend/package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `.env.example`, all of `src/app` (routes, API handlers, `proxy.ts`, layouts), `src/components`, `src/data`, `src/hooks`, `src/lib`, `src/styles`
- Backend: `backend/package.json`, `backend/tsconfig.json`, all of `backend/src`, `backend/migrations`, `backend/scripts`
- Automation: `.github/workflows/ci.yml`, `.github/workflows/jira-auto-deploy.yml`, `.github/scripts/jira-agent.mjs`
- Asset payload: `frontend/public/` (size and file counts)

Measurements used throughout:

| Metric | Value |
| --- | --- |
| Tracked files (repo) | ~1,837 |
| Source files (`app`/`components`/`data`/`lib`/`hooks`/`backend/src`) | ~190 |
| Frontend `app/` files | 111 |
| Components | 43 `.tsx` |
| CSS Modules | 43 |
| Data files | 15 |
| Backend source files | 9 |
| `frontend/public/` | **390 MB**, 1,577 tracked files |
| Video files in `public/` | 45 files, **233 MB** |
| Automated tests | **0** |
| DB migrations | 2 (48 lines total) |

---

## 3. Current architecture

### 3.1 Technology stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js **16.5.1** (App Router), React **19.3** |
| Language | TypeScript 5.9, `strict: true`, `noEmit` |
| Styling | Tailwind CSS v4 entry (`globals.css`) + CSS Modules + token variables (`styles/tokens.css`) |
| State/data | No client data library; server components + JSON content modules |
| Auth | **Neon Managed Better Auth** (`@neon/auth`), server-validated session cookie |
| Database | Postgres (Neon) via `pg` `Pool`; schemas `site_forms`, `site_chat` |
| Validation | `zod` (forms + auth routes); hand-written validators (chat) |
| Animation | Rive (`@rive-app/canvas`, `@rive-app/webgl2`), Swiper 11 |
| Email notify | FormSubmit (`formsubmit.co/ajax`) — no SDK |
| AI (optional) | OpenAI-compatible HTTP calls to Groq/Gemini/OpenRouter or custom endpoint |
| Monorepo | npm workspaces (`frontend`, `backend`) |
| Deploy | Vercel single service rooted at `frontend/` (`vercel.json` `services`) |
| CI | GitHub Actions (`ci.yml` added; `jira-auto-deploy.yml` bot) |

### 3.2 Runtime topology

```text
Browser
  │  (same-origin fetch, URL-encoded forms / JSON)
  ▼
Next.js (frontend, App Router)
  ├─ Server Components  ── reads JSON content in src/data
  ├─ Client Components  ── Navbar, overlays, forms, Rive/Swiper
  ├─ Route handlers (src/app/api/**)
  │     ├─ /api/auth/[...path]   → backend/src/routes.ts   → Neon Auth (HTTP)
  │     ├─ /api/forms/[kind]     → backend/src/forms       → Postgres + FormSubmit
  │     ├─ /api/chat             → backend/src/chat/storage + src/lib/chat (AI optional)
  │     └─ /api/chat/handoff     → backend/src/chat        → Postgres + FormSubmit
  └─ proxy.ts (middleware) ── Google OAuth callback only
  │
  ├─ Postgres (Neon): site_forms.submissions, site_chat.requests
  ├─ Neon Auth (managed): users/sessions/verification (external)
  ├─ FormSubmit (external): team notification emails
  └─ AI provider (external, optional)
```

### 3.3 Key flows (as implemented)

- **Auth / authorization**
  - `backend/src/auth/index.ts`: `authConfig()` builds config from env (returns `null` when unset); `currentAccount()` reads the session cookie and calls the provider's `/get-session` on **every** private request (`disableCookieCache`), rejects unverified/expired/mismatched sessions; `requireAccount()` redirects to `/login`.
  - `backend/src/routes.ts`: single `GET`/`POST` handler for `/api/auth/[...path]` with a `zod` discriminated union over `action`; enforces `Origin === config.origin`, JSON content type, rate limits via provider errors.
  - `frontend/src/proxy.ts`: middleware enabled only for the Google callback when `AUTH_GOOGLE_ENABLED=true`.
- **Public forms**
  - `backend/src/forms/index.ts`: byte-capped body reader, origin check, `application/x-www-form-urlencoded` enforcement, `zod` `strictObject` schemas per `FormKind`, UUIDv4 idempotency key, then `saveSubmission()`.
  - `backend/src/forms/storage.ts`: claims a row (`notification_started_at`), notifies via FormSubmit, records `notified_at`; supports retry/conflict/in-progress semantics.
- **Chat**
  - `frontend/src/app/api/chat/route.ts`: validates messages, checks deterministic site answer, optionally calls AI if configured and under quota.
  - `backend/src/chat/storage.ts`: salted `sha256` visitor hash, per-hour/day and global-daily quotas in `site_chat.requests`; **fails open** when DB is unavailable.
  - `backend/src/chat/index.ts`: consented handoff saves a `chat` submission + emails the team.
- **Data access**
  - `backend/src/db/index.ts`: lazy singleton `Pool` (`max: 4`), attached to Vercel function lifecycle.
- **Content**
  - `frontend/src/data/`: JSON content + typed TS adapters (`caseStudyArchive.ts`, `caseStudyDetails.ts`), nav/config (`gojiData.ts`), homepage copy (`homeContent.ts`), service catalog (`serviceCategories.ts`).

### 3.4 Deployment / automation

- `vercel.json` defines one service `web` rooted at `frontend/` and rewrites all paths to it; the frontend bundles `backend` via `transpilePackages: ["@goji/backend"]`.
- `jira-auto-deploy.yml`: a Jira-triggered bot that applies an AI edit, type-checks + builds in a sandboxed Docker container, commits, and pushes to `main`.
- `ci.yml`: `npm ci → lint → typecheck → build` on PR/push (added in `75e0fba`).

---

## 4. Current directory structure

```text
goji-labs-replica/
├── .github/
│   ├── scripts/jira-agent.mjs          (308 lines)
│   └── workflows/{ci.yml, jira-auto-deploy.yml}
├── .agents/                            agent skills (tooling, tracked)
├── docs/                               architecture.md, JIRA_AUTOMATION_SETUP.md
├── backend/
│   ├── src/
│   │   ├── auth/index.ts
│   │   ├── chat/{index.ts, storage.ts}
│   │   ├── db/index.ts
│   │   ├── forms/{index.ts, options.ts, storage.ts}
│   │   ├── product-compass/index.ts
│   │   └── routes.ts
│   ├── migrations/{001_form_submissions.sql, 002_chat_usage.sql}
│   ├── scripts/configure-auth.sh
│   ├── tsconfig.json
│   └── package.json
├── frontend/
│   ├── public/                        390 MB static assets
│   ├── src/
│   │   ├── app/
│   │   │   ├── (accounts)/ (company)/ (contact)/ (home)/
│   │   │   ├── (resources)/ (services)/ (verticals)/ (work)/
│   │   │   ├── api/{auth,chat,forms}/
│   │   │   ├── layout.tsx, globals.css, icon.png
│   │   ├── components/{blog,forms,layout,overlays,sections,ui}
│   │   ├── data/{blog,work}/ + *.ts|json
│   │   ├── hooks/
│   │   ├── lib/{chat/}
│   │   └── styles/tokens.css
│   ├── next.config.ts, postcss.config.mjs, tsconfig.json
│   └── package.json, .env.example
├── package.json (workspaces), package-lock.json
├── vercel.json, eslint.config.mjs
└── README.md, AGENTS.md, opencode.jsonc, skills-lock.json
```

---

## 5. Problems discovered

Severity reflects **impact on maintainability/correctness**, not necessarily urgency. "Change risk" is the risk of fixing it.

### 5.1 Structural organization

| ID | Severity | Finding | Evidence |
| --- | --- | --- | --- |
| S-1 | 🟢 Good | Frontend route groups are idiomatic and domain-based; route-local UI uses private `_components`. | 8 route groups in `src/app`; `_components` used in `(home)`, `(work)`, `(company)`, `(accounts)`. |
| S-2 | 🟡 Medium | **Top-level dynamic route reserves the entire URL namespace.** `(services)/[category]/page.tsx` resolves to `/[category]`. | `generateStaticParams` + `dynamicParams=false` map service hrefs; any new top-level route must not collide with a service href. |
| S-3 | 🟡 Medium | **Backend HTTP concerns are mixed with domain/business logic** in one module. | `backend/src/forms/index.ts` (148 lines) reads the raw body, enforces content-type/origin/size, validates, orchestrates persistence, and formats responses/redirects. |
| S-4 | 🟢 Good | Backend is now domain-modular (`auth`, `chat`, `db`, `forms`, `product-compass`) with stable `@goji/backend/*` export names. | `backend/package.json` `exports`; no frontend import changes needed. |
| S-5 | 🟢 Good | Content is separated from presentation via `src/data` with typed adapters over JSON. | `caseStudyArchive.ts` / `caseStudyDetails.ts` import JSON and export types. |

### 5.2 Duplicate code

| ID | Severity | Finding | Evidence |
| --- | --- | --- | --- |
| D-1 | 🟠 High | **Origin/same-origin validation is implemented three different ways** with subtly different semantics. | `backend/src/forms/index.ts` (`origin !== target.origin && origin !== externalOrigin`), `backend/src/routes.ts` (`origin !== config.origin`), `frontend/src/lib/chat/http.ts` (`sameOrigin`). |
| D-2 | 🟡 Medium | **`privateHeaders` no-store constant duplicated.** | `backend/src/forms/index.ts`, `backend/src/routes.ts`, `frontend/src/lib/chat/http.ts`. |
| D-3 | 🟢 Low | Redundant branch with identical outcomes. | `frontend/src/lib/chat/reply.ts` `linkLabel()` returns the same string in both ternary arms for services. |
| D-4 | 🟢 Low | Same CSS Module basename reused (`Article.module.css`) in multiple routes. | Blog, guides, templates, use-cases. Scoped by CSS Modules, but confusing to navigate. |

### 5.3 Files with too many responsibilities

| ID | Severity | File | Lines | Concern |
| --- | --- | --- | --- | --- |
| R-1 | 🟡 Medium | `frontend/src/lib/chat/knowledge.ts` | 364 | Knowledge index + search + scoring in one module (server-only). |
| R-2 | 🟡 Medium | `frontend/src/components/overlays/ContactWidget.tsx` | 326 | Chat UI + handoff form + state machine; single client component. |
| R-3 | 🟡 Medium | `frontend/src/components/layout/Navbar.tsx` | 305 | Desktop panels + mobile dialog + account status in one client component. |
| R-4 | 🟡 Medium | `frontend/src/lib/chat/reply.ts` | 300 | Pattern matching, answer composition, follow-ups, transcript formatting. |
| R-5 | 🟡 Medium | `backend/src/forms/index.ts` | 148 | See S-3. |
| R-6 | 🟢 Low | `frontend/src/components/sections/HeroSection.tsx` | 260 | Layout + grid interaction + props union. |

### 5.4 Tight coupling / module boundaries

| ID | Severity | Finding |
| --- | --- | --- |
| C-1 | 🟢 Good | Backend imports are acyclic: `routes→auth`, `chat→{storage,forms,forms/storage}`, `forms→{options,storage,product-compass}`, `{storage}→db`. No cycles found. |
| C-2 | 🟡 Medium | Frontend route handlers reach into `@goji/backend/*` **and** `@/lib/chat/*`; the chat logic lives in two places (backend for quota/handoff, frontend lib for validation/reply/provider). Acceptable, but the boundary is implicit. |
| C-3 | 🟢 Good | `server-only` guards on all backend modules and chat lib prevent accidental client bundling. |
| C-4 | 🟢 Low | `backend` is imported as TypeScript source through Next `transpilePackages` (no build step). Fine for Vercel, but means the package is not independently runnable/tested. |

### 5.5 Circular dependencies

None found in `backend/src` or `frontend/src`. The dependency graph is a DAG.

### 5.6 Unnecessary complexity

| ID | Severity | Finding |
| --- | --- | --- |
| X-1 | 🟢 Low | `backend/src/forms/index.ts` implements a custom streaming body reader instead of `request.text()`; justified by the byte cap, but worth a comment/test. |
| X-2 | 🟢 Low | `backend/src/routes.ts` casts the OTP plugin through `unknown` (`emailOtp`) to work around SDK 0.8 types. Necessary workaround; document it. |
| X-3 | 🟢 Low | `proxy.ts` computes `authConfig()` at module load; harmless but couples middleware init to env at import time. |

### 5.7 Security concerns

| ID | Severity | Finding | Notes |
| --- | --- | --- | --- |
| SEC-1 | 🟢 Good | Sessions validated against provider on every private request; rejects unverified/expired/mismatched sessions. | Strong. |
| SEC-2 | 🟢 Good | Origin checks on auth, forms, and chat; JSON content-type enforcement; body size caps; UUID idempotency. | Strong CSRF mitigation. |
| SEC-3 | 🟡 Medium | **Chat visitor hashing falls back to a hard-coded salt** (`"goji-labs-phil"`) when `CHAT_RATE_SALT` is unset. | Predictable hashes across deployments; set the env in production. |
| SEC-4 | 🟡 Medium | Team notifications rely on **FormSubmit** with browser-like headers to pass Cloudflare. | Third-party dependency; if FormSubmit changes, delivery breaks (rows are still saved). |
| SEC-5 | 🟢 Good | No secrets in repo; `.env*` ignored, `.env.example` documents names only. | Verified. |
| SEC-6 | 🟢 Low | Jira bot pushes to `main` with `contents: write`. | Documented; requires branch protection + trusted authors (see deployment note). |

### 5.8 Scalability / operational bottlenecks

| ID | Severity | Finding |
| --- | --- | --- |
| P-1 | 🟡 Medium | DB pool is fixed at `max: 4` per instance; no documented connection/region strategy for traffic growth. |
| P-2 | 🟡 Medium | Migrations are **manual** (`psql -f`); no runner, no version tracking table. Risk of drift between environments. |
| P-3 | 🟡 Low | Chat quota performs a `count(*)` per request; acceptable now, could cache at higher volume. |
| P-4 | 🟠 High | **390 MB of media committed to git** (233 MB video). Clones and CI checkouts are slow and history cannot shrink easily. |
| P-5 | 🟢 Low | Statically generated marketing pages scale well; dynamic routes are only auth/forms/chat. |

### 5.9 Missing tests

| ID | Severity | Finding |
| --- | --- | --- |
| T-1 | 🟠 High | **Zero automated tests and no test runner.** Untested: form validation/transforms, idempotency/claim logic, origin checks, chat quota, answer selection, product-compass scoring, archive filtering. |
| T-2 | 🟡 Medium | CI (added) runs lint/typecheck/build but **no tests**. |

### 5.10 Configuration, environment, dependencies, docs

| ID | Severity | Finding |
| --- | --- | --- |
| CFG-1 | 🟠 High | **Node version drifts across three definitions:** README says **24 LTS**, `ci.yml` uses **22**, `jira-auto-deploy.yml` uses **20**. |
| CFG-2 | 🟡 Medium | No `engines` field or `.nvmrc`; no startup validation that required env vars are present. `authConfig()` silently returns `null` (graceful, but opaque). |
| CFG-3 | 🟢 Good | `frontend/.env.example` documents `NEON_AUTH_*`, `AUTH_*`, `DATABASE_URL`, and optional AI keys. |
| CFG-4 | 🟢 Low | `CHAT_DAILY_AI_LIMIT` is read at module load; README says default 250, production 200 — document parity. |
| DEP-1 | 🟢 Good | Dependencies are minimal and pinned where it matters. `@rive-app/webgl2` appears used alongside `@rive-app/canvas` (verify both are needed). |
| DOC-1 | 🟢 Good | README + `docs/architecture.md` are unusually thorough. |
| DOC-2 | 🟡 Low | `docs/architecture.md` describes the backend tree; keep it in sync as modules evolve. README example repo name (`goji-labs-clone`) vs local dir name differ (cosmetic). |
| ROOT-1 | 🟢 Low | Agent tooling (`.agents/`, `opencode.jsonc`, `skills-lock.json`) is tracked at the repo root. Functional, but mixes concerns with application config. |
| ROOT-2 | 🟢 Good | Stray root build artifacts and `frontend/cache/` were removed in `75e0fba`; `frontend/AGENTS.md` is Next-generated. |

---

## 6. Recommended improvements

Ordered by value-to-risk. **Every recommendation preserves external behavior** (routes, tables, env var names, provider usage, UI).

### P0 — Safe, high value

| ID | Change | Addresses | Risk |
| --- | --- | --- | --- |
| A-1 | Add a **test baseline** (Vitest) for pure logic: forms validation/transform, product-compass scoring, `readFilters`/`filterArchive`, chat `parseMessages`/`siteAnswer`, quota math (with a fake DB). Add `test` script + CI step. | T-1, T-2 | **Low** (dev-only; cannot affect runtime) |
| A-2 | **Standardize Node**: `.nvmrc` + root `engines`, align README and `ci.yml` on one LTS. | CFG-1, CFG-2 | **Low** |
| A-3 | Document `CHAT_RATE_SALT` as required in production; add a startup/config note. | SEC-3 | **Low** |
| A-4 | Reconcile `docs/architecture.md` and README with the current tree. | DOC-2 | **Low** |

### P1 — Medium value, medium risk (do after tests exist)

| ID | Change | Addresses | Risk |
| --- | --- | --- | --- |
| B-1 | Extract a shared `backend/src/http/` module: `sameOrigin()`, `privateHeaders()`, `errorMessage()`, body-limit helper. Reuse in `forms`, `routes`, and (via re-export) chat. Keep each caller's semantics identical. | D-1, D-2 | **Medium** (must preserve the three distinct origin rules) |
| B-2 | Split `forms/index.ts` into `schema.ts` (zod), `handler.ts` (HTTP), `notify.ts` (FormSubmit). Preserve exported `submitForm`/`sendTeamNotification`. | S-3, R-5, X-1 | **Medium** |
| B-3 | Introduce a small structured logger (`backend/src/logging/`) wrapping `console.*` with level + context; replace ad-hoc `console.error` calls. No behavior change. | Logging gap | **Low–Medium** |
| B-4 | Split chat concerns: `reply.ts` → `answers.ts` + `handoff.ts`; optionally `knowledge.ts` → index vs search. Keep exports. | R-1, R-4 | **Medium** |
| B-5 | Add a migration runner/`schema_migrations` convention (or document the manual process precisely). | P-2 | **Medium** |

### P2 — High value, high risk (separate project)

| ID | Change | Addresses | Risk |
| --- | --- | --- | --- |
| C-1 | Move large media out of `frontend/public/` to object storage/CDN with an asset-URL helper and rewrite references incrementally. | P-4 | **High** (broken images/videos if incomplete) |
| C-2 | Consider scoping the catch-all service route under `/services/*` or keeping `/[category]` with an explicit reserved-namespace doc/test. | S-2 | **Medium–High** (URL compatibility) |
| C-3 | Decompose `ContactWidget` / `Navbar` into subcomponents. | R-2, R-3 | **Medium** (UI regression risk) |
| C-4 | Rename duplicate `Article.module.css` per route. | D-4 | **Low–Medium** (mechanical, verify styles) |

### Explicitly **not** recommended

- No rewrite, no framework/library swaps, no UI redesign.
- No renaming of routes, DB tables/columns, env vars, or public `@goji/backend/*` entry points.
- No new state-management or data-fetching library.
- No change to auth provider or session semantics.
- No change to the Jira bot's behavior.

---

## 7. Dependencies between proposed changes

```text
A-1 (tests) ──► B-1 (shared http) ──► B-2 (split forms)
            ├──► B-4 (split chat)
            └──► B-3 (logger)
A-2 (node)  ── independent
A-3, A-4    ── independent (docs)
B-5 (migrations) ── independent, but do before any schema-touching work
C-1 (media)  ── independent; needs C-2 decision only if URLs move
C-3 (UI split) ── independent, but should follow A-1 for component tests if desired
```

**Rule:** test baseline (A-1) must land *before* B-1/B-2/B-4, so equivalence can be proven.

---

## 8. Risk legend

| Level | Meaning |
| --- | --- |
| 🟢 Low | Localized, reversible, no external contract change; verifiable by typecheck/build. |
| 🟡 Medium | Touches shared logic or module boundaries; needs behavior-equivalence checks (tests) and a build. |
| 🟠 High | Cross-cutting or user-visible; needs a phased plan, feature verification, and rollback. |

---

## 9. Strengths to preserve

- Route-group organization and `_components` convention.
- Backend domain modules + stable export names.
- Server-side session validation on every private request.
- Idempotent form persistence with retry/conflict handling.
- Graceful degradation: chat works without AI or DB; accounts degrade when unconfigured.
- Strong docs and `server-only` boundaries.
- Same-origin enforcement and body-size caps.

---

## 10. Recommended next step

Proceed to **Phase 2 (Proposed Architecture)** only for items where this audit shows real value (P0 + selected P1), then **Phase 3 (Baseline Verification)** to formally record the current green state (`lint`, `typecheck`, `build`) before any refactor. Given the current build is green at `75e0fba`, the safest first execution step is **A-1 + A-2**, which cannot affect runtime behavior.
