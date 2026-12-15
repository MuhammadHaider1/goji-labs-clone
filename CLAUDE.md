# Goji Labs website replica

@AGENTS.md

Marketing site replica of the Goji Labs agency. Next.js 16 (App Router), React 19, TypeScript (strict), Tailwind CSS v4 + CSS Modules. npm workspaces monorepo: `frontend/` (the Next app) and `backend/` (TypeScript source imported by the frontend; no build step).

**Next.js 16 differs from what you know.** Before writing route, config, caching, or middleware code, read the matching guide in `node_modules/next/dist/docs/` (start at `index.md`). For example, middleware is `frontend/src/proxy.ts`, not `middleware.ts`.

## Commands

Run everything from the repo root with npm (Node 24 LTS is what CI uses).

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server at http://localhost:3000 |
| `npm run lint` | ESLint (root `eslint.config.mjs`, `next/core-web-vitals` + `next/typescript`) |
| `npm run typecheck` | `next typegen && tsc --noEmit` for frontend, `tsc --noEmit` for backend |
| `npm run build` | Production build (frontend) |

There is no test runner. CI (`.github/workflows/ci.yml`) runs `npm ci`, lint, typecheck, build. **Before declaring work done, run `npm run lint && npm run typecheck`, and `npm run build` for anything touching routes, data, or config.** Public pages work with no `.env`.

## Layout

- `frontend/src/app/`: routes grouped by section: `(home)`, `(accounts)`, `(company)`, `(contact)`, `(resources)`, `(services)`, `(verticals)`, `(work)`, plus `api/` route handlers. Route-local UI, styles, and content live beside the route, with shared route-group pieces in `_components/`.
- `frontend/src/components/`: shared UI (`layout`, `sections`, `ui`, `forms`, `overlays`, `blog`), each component with its own CSS Module beside it. Put a component here only when more than one route group needs it.
- `frontend/src/data/`: content (`homeContent.ts`, `gojiData.ts` for nav/footer, `blog/`, `work/` with case-study JSON). Copy changes usually belong here, not in components.
- `frontend/src/lib/chat/`: "Phil" site-assistant logic (knowledge index, reply, provider, validation).
- `frontend/src/styles/tokens.css`: theme tokens (`--nav-*`, `--hero-*`, colors, type). Use tokens instead of hard-coded values.
- `backend/src/`: domain modules `auth/`, `chat/`, `db/`, `forms/`, `product-compass/`, plus `routes.ts`. SQL in `backend/migrations/`.
- `docs/`: `architecture.md` (detailed structure, Navbar/Hero specs), `ARCHITECTURE_AUDIT.md` (known issues), `JIRA_AUTOMATION_SETUP.md`.

All app code goes under `frontend/src/` or `backend/src/`. The repo-root `src/` directory is not part of the app: nothing there is built or linted by the workspaces.

## Conventions

- Import frontend code with `@/…` (resolves to `frontend/src/`). Import backend code only through its declared exports: `@goji/backend/auth`, `/chat`, `/chat-storage`, `/forms`, `/form-options`, `/product-compass`, `/routes`. Adding a new entry point means adding it to `backend/package.json` `exports`.
- Backend modules start with `import "server-only"`. Keep them server-side; never import them from a client component.
- Route handlers under `frontend/src/app/api/*` are thin wrappers over `@goji/backend/*`. Put validation, persistence, and logic in the backend or `lib/chat`, not in the handler.
- Backend validation uses `zod` (v4). Mutating endpoints check same-origin, require JSON content type, cap body size, and respond with `Cache-Control: private, no-store`. Follow these patterns for new endpoints.
- Default to Server Components. Add `"use client"` only for state, effects, or browser APIs.
- Styling: CSS Modules per component plus tokens; Tailwind is used mainly through the `@theme inline` utilities. Don't add a new styling approach.
- `(services)/[category]` is a top-level dynamic route that owns service URLs. A new top-level route must not collide with a service href.
- Accessibility matters here: skip link, per-route `main` landmark, keyboard-operable menus, `prefers-reduced-motion` respected. Preserve these when editing the Navbar, carousels, or animations.
- Keep the diff focused. Don't commit `.env*` files, secrets, or large media. `frontend/public/` is already ~390 MB, so add assets sparingly and compress them.

## Environment and data

Copy `frontend/.env.example` to `frontend/.env.local`. All variables are server-only.

- `DATABASE_URL` (pooled Postgres): form submissions in `site_forms.submissions`. Migrations are manual (`psql -f backend/migrations/00X_*.sql`), so say so when you add one.
- `NEON_AUTH_BASE_URL`, `NEON_AUTH_COOKIE_SECRET`, `AUTH_APP_ORIGIN`, `AUTH_GOOGLE_ENABLED`: Managed Better Auth. Without them, account pages show "unavailable" and `authConfig()` returns `null`. This is by design.
- `GROQ_API_KEY`, `GOOGLE_API_KEY`, `OPENROUTER_API_KEY`, `CHAT_*`: optional. Phil answers from the site index without any of them.

## Deployment and automation

- `main` is production and deploys to Vercel through `vercel.json` (one Next service rooted at `frontend/`). Work on a branch and open a PR. Don't push to `main` directly.
- Branch and commit style in history: `feat(KAN-10): …`, `fix: …`, `docs: …`, `ci: …`, `style: …`.
- A Jira issue labeled `ai-agent` triggers `.github/workflows/jira-auto-deploy.yml`, and a bot commits edits limited to `frontend/src/` straight to `main`. Don't change that workflow or `.github/scripts/jira-agent.mjs` without reading `docs/JIRA_AUTOMATION_SETUP.md`.

## Known gaps (see `docs/ARCHITECTURE_AUDIT.md`)

No tests, manual migrations, and duplicated origin/no-store helpers across `backend/src/forms`, `backend/src/routes.ts`, and `frontend/src/lib/chat/http.ts`. If you touch one of these, keep all three consistent, or extract the shared helper.
