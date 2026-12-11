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

Open [http://localhost:3000](http://localhost:3000). The booking and newsletter forms send submissions through FormSubmit, including during local development. Their recipient is set by `contactEmail` in [`frontend/src/data/gojiData.ts`](frontend/src/data/gojiData.ts). Account forms have a separate backend.

## Enable accounts

1. In an owned Neon project, enable **Managed Better Auth** on a **development** Postgres branch. Neon creates and migrates `neon_auth` (users, credential hashes, sessions and verification records). The app calls the managed service; it doesn't need a database owner password or a second users table.
2. Authenticate the Neon CLI as the project owner. Configure signup verification, OTP delivery, session revocation after reset, the app name and the trusted origin for **that branch**:

   ```sh
   bash backend/configure-auth.sh PROJECT_ID BRANCH_ID http://localhost:3000
   ```

3. Copy [`frontend/.env.example`](frontend/.env.example) to `frontend/.env.local`. Set `NEON_AUTH_BASE_URL` to that branch's **Auth URL** (not the SQL connection string), generate `NEON_AUTH_COOKIE_SECRET` with `openssl rand -hex 32`, and set `AUTH_APP_ORIGIN` to the exact application origin. Restart the app. All three settings are server-only.
4. The navbar now links to `/login` or `/account` on desktop and mobile. Email signup sends a six-digit code; `/verify-email` can resend it. `/forgot-password` sends a single-use link to `/reset-password`. `/account/security` requires the current password and signs out other sessions. Booking stays public at `/book-a-call`.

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
| `npm run typecheck` | Generate Next.js route types and check TypeScript. |
| `npm run build` | Create a production build. |
| `npm start` | Serve the production build locally after running `npm run build`. |

## Where to make changes

- **Pages and articles:** [`frontend/src/app/`](frontend/src/app/) groups routes by section, including `(accounts)/` for account screens.
- **Account backend:** [`backend/`](backend/) contains the server-only Neon integration, fresh session checks and account operations. A thin Next.js route mounts them at `/api/auth/*` on the same origin.
- **Shared UI:** [`frontend/src/components/`](frontend/src/components/) contains the navigation, homepage sections, carousels, and forms. Component styles use CSS Modules alongside Tailwind CSS 4.
- **Content:** Edit [`homeContent.ts`](frontend/src/data/homeContent.ts) for featured projects and homepage copy, [`gojiData.ts`](frontend/src/data/gojiData.ts) for navigation and footer links, or [`frontend/src/data/work/`](frontend/src/data/work/) for the case-study catalog and search data.
- **Design and media:** [`frontend/src/styles/tokens.css`](frontend/src/styles/tokens.css) defines shared colors, type, and spacing. [`frontend/public/`](frontend/public/) holds fonts, images, videos, and Rive animations.

## Deployment

Vercel deploys `main` as one project from the repository root. [`vercel.json`](vercel.json) routes the site to a single Next.js service in `frontend/`, which bundles the `backend/` workspace. See the [architecture guide](ARCHITECTURE.md) and [Jira automation guide](docs/JIRA_AUTOMATION_SETUP.md).
