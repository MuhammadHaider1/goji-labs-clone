# Goji Labs website replica

This project recreates the Goji Labs agency website in Next.js 16 (App Router), React 19, and TypeScript. The homepage features a scroll-responsive video showreel and animated project metrics. Beyond the homepage, visitors can search case studies by keyword, filter them by industry or service, and explore the services, blog, guides, and template library.

**[Open the live demo](https://gojilabsreplica.vercel.app)** · [Browse case studies](https://gojilabsreplica.vercel.app/case-studies) · [Explore templates](https://gojilabsreplica.vercel.app/templates)

## Run locally

Use Node.js 24 LTS and npm. Run commands at the repository root. Public pages work without an `.env` file.

```sh
git clone https://github.com/MuhammadHaider1/goji-labs-clone.git
cd goji-labs-clone
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Store public form submissions

Booking requests (including the Press page), discovery-call availability, newsletter signups, template requests and Product Compass answers are saved in Postgres before FormSubmit emails the team. The recipient is `contactEmail` in [`frontend/src/data/gojiData.ts`](frontend/src/data/gojiData.ts).

### Phil, the site assistant

Phil answers from an index built from the site's services, case studies, blog titles and excerpts, pages and 98 FAQs. Without any AI key he still answers from that index. To use a free-tier model, set one of these server-only keys in Vercel (and `frontend/.env.local` for local testing):

| Variable | Provider | Default model |
| --- | --- | --- |
| `GROQ_API_KEY` | Groq free tier (~1,000 requests/day, no card) | `openai/gpt-oss-20b`, then `openai/gpt-oss-120b` |
| `GOOGLE_API_KEY` or `GEMINI_API_KEY` | Google Gemini (AI Studio free tier, no billing account) | `gemini-flash-lite-latest` |
| `OPENROUTER_API_KEY` | OpenRouter `:free` models | `nvidia/nemotron-3.5-super-vl:free`, then `nvidia/nemotron-3-ultra-550b-a55b:free` |
| `CHAT_AI_API_KEY`, `CHAT_AI_BASE_URL`, `CHAT_AI_MODEL` | Any OpenAI-compatible endpoint | must be set together |

Free models rotate and are sometimes rate-limited upstream. Phil retries once on `CHAT_AI_FALLBACK_MODEL` (default `nvidia/nemotron-3-ultra-550b-a55b:free`). If both fail, or the model returns nothing, Phil answers from the site index. No provider is required, and no paid credits are purchased.

`CHAT_AI_MODEL` overrides the default model. If the model errors, hits its daily free limit, or is unset, Phil falls back to the site index. Run [`backend/migrations/002_chat_usage.sql`](backend/migrations/002_chat_usage.sql) for the rate-limit table; limits are 25 AI answers per visitor per hour, 80 per day, and `CHAT_DAILY_AI_LIMIT` site-wide per day (200 in production). Authoritative FAQ, service and case-study copy answers directly and does not spend the model allowance. Only a salted hash of the network address is stored, never the message.

Messages are not emailed during normal chat. The team is emailed only when a visitor chooses **Talk to a person**, enters an email address, and confirms. That conversation is saved in `site_forms.submissions` as a `chat` row and sent through FormSubmit.


1. Run [`backend/migrations/001_form_submissions.sql`](backend/migrations/001_form_submissions.sql) once on each target database. Select the branch in the Neon SQL Editor, or use a direct connection: `psql "$DATABASE_URL_UNPOOLED" -v ON_ERROR_STOP=1 -f backend/migrations/001_form_submissions.sql`.
2. Set the server-only `DATABASE_URL` in `frontend/.env.local` for local development and separately in each Vercel environment. Use that environment’s **pooled Postgres URL**. A separate runtime role needs `USAGE` on schema `site_forms` and `SELECT`, `INSERT`, `UPDATE` on `site_forms.submissions`.
3. View submissions in `site_forms.submissions` in Neon. Each row has a form type, timestamp, submitting page when available, contact email when supplied, and validated fields. `notified_at` is set when FormSubmit confirms delivery. If email fails, the row remains saved and the form can retry the notification.

## Enable accounts

1. In an owned Neon project, enable **Managed Better Auth** on a **development** Postgres branch. Neon creates and migrates `neon_auth` (users, credential hashes, sessions and verification records). The app calls the managed service; it doesn't need a database owner password or a second users table.
2. Authenticate the Neon CLI as the project owner. Configure signup verification, OTP delivery, session revocation after reset, the app name and the trusted origin for **that branch**:

   ```sh
   bash backend/scripts/configure-auth.sh PROJECT_ID BRANCH_ID http://localhost:3000
   ```

3. In `frontend/.env.local` (see [`frontend/.env.example`](frontend/.env.example)), set `NEON_AUTH_BASE_URL` to that branch's **Auth URL** (not the SQL connection string), generate `NEON_AUTH_COOKIE_SECRET` with `openssl rand -hex 32`, and set `AUTH_APP_ORIGIN` to the exact application origin. Restart the app. All three settings are server-only.
4. The navbar now links to `/login` or `/account` on desktop and mobile. Email signup sends a six-digit code; `/verify-email` asks only for the code because the email comes from signup. `/forgot-password` sends a single-use link to `/reset-password`. `/account/security` requires the current password and signs out other sessions. Booking stays public at `/book-a-call`.

### Preview and production

The [live demo](https://gojilabsreplica.vercel.app/login) uses Neon's shared, rate-limited email sender for signup codes and password resets. Account emails come from Neon, not the booking form's FormSubmit service.

For Google sign-in, Neon's shared Google OAuth client is for team testing in development and Preview. For public sign-in, create a Google OAuth **Web application**, register `{NEON_AUTH_BASE_URL}/callback/google` as its redirect URI, and configure its client ID and secret on the live Neon branch. Keep the credentials in Neon. Google returns to Neon, which sends the browser back to the site's `/api/auth/google/callback` to finish opening **My account**. [Neon Google OAuth setup](https://neon.com/docs/auth/guides/setup-oauth#replace-shared-google-keys).

Once the branch's provider is ready, set `AUTH_GOOGLE_ENABLED=true` in the matching app environment and redeploy. This enables **Continue with Google** on both forms and the Google sign-in endpoint. Without this setting, login and signup use email only.

Use separate Neon branches, origins and cookie secrets in each Vercel environment. Register a **stable branch alias** for Preview and use only test accounts there. Configure the deployed branch with its exact HTTPS origin and disable localhost. For a public launch beyond the demo, configure and test a verified SMTP sender under **Settings → Better Auth**. [Neon production checklist](https://neon.com/docs/auth/production-checklist).

Set the three variables in Vercel **before building** and redeploy after changing them. Without them the account screens explain that accounts are unavailable. On a configured preview, confirm signup/verification/resend, sign-in after refresh, direct access to both private pages, logout, and password change/reset using two independent browser sessions. Check that old sessions, the old password and a used or expired reset link are rejected.

## Check and build

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check the source with ESLint. |
| `npm run typecheck` | Generate Next.js route types and type-check both the frontend and backend workspaces. |
| `npm run build` | Create a production build. |
| `npm start` | Serve the production build locally after running `npm run build`. |

## Where to make changes

- **Pages and articles:** [`frontend/src/app/`](frontend/src/app/) groups routes by section. `(home)/page.tsx` serves `/`; its homepage-only sections and styles live in `(home)/_components/`.
- **Backend:** [`backend/`](backend/) owns account operations and public form submissions. Source is grouped by domain under [`backend/src/`](backend/src/) (`auth/`, `chat/`, `db/`, `forms/`, `product-compass/`); SQL lives in [`backend/migrations/`](backend/migrations/) and operational scripts in [`backend/scripts/`](backend/scripts/). Next.js route handlers expose them at `/api/auth/*`, `/api/chat/*` and `/api/forms/*` on the same origin, importing via `@goji/backend/*`.
- **Shared UI:** [`frontend/src/components/`](frontend/src/components/) contains site layout, overlays, reusable sections, UI primitives, forms and blog cards. Keep CSS Modules beside the component that owns them. Shared React hooks live in [`frontend/src/hooks/`](frontend/src/hooks/).
- **Content:** Edit [`homeContent.ts`](frontend/src/data/homeContent.ts) for homepage copy and logos, [`gojiData.ts`](frontend/src/data/gojiData.ts) for navigation and footer links, and [`frontend/src/data/blog/`](frontend/src/data/blog/) for Blog and Press. The [case-study catalog](frontend/src/data/work/caseStudyArchive.json) supplies project names, descriptions and metrics; [`featuredStudies.ts`](frontend/src/data/work/featuredStudies.ts) selects the homepage lineup and artwork.
- **Design and media:** [`frontend/src/styles/tokens.css`](frontend/src/styles/tokens.css) defines shared colors, type, and spacing. [`frontend/public/`](frontend/public/) holds fonts, images, videos, and Rive animations.

## Deployment

Vercel deploys `main` as one project from the repository root. [`vercel.json`](vercel.json) routes the site to a single Next.js service in `frontend/`, which bundles the `backend/` workspace. See the [architecture guide](docs/architecture.md) and [Jira automation guide](docs/JIRA_AUTOMATION_SETUP.md).
