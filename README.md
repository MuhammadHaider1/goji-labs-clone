# Goji Labs website replica

This project recreates the Goji Labs agency website in Next.js 16 (App Router), React 19, and TypeScript. The homepage features a scroll-responsive video showreel and animated project metrics. Beyond the homepage, visitors can search case studies by keyword, filter them by industry or service, and explore the services, blog, guides, and template library.

**[Open the live demo](https://gojilabsreplica.vercel.app)** · [Browse case studies](https://gojilabsreplica.vercel.app/case-studies) · [Explore templates](https://gojilabsreplica.vercel.app/templates)

## Run locally

Use Node.js 24 LTS and npm. No `.env` file is required to run the app.

```sh
git clone https://github.com/MuhammadHaider1/goji-labs-clone.git
cd goji-labs-clone
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The booking and newsletter forms send submissions through FormSubmit, including during local development. The recipient is set by `contactEmail` in [`src/data/gojiData.ts`](src/data/gojiData.ts).

## Check and build

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check the source with ESLint. |
| `npm run typecheck` | Generate Next.js route types and check TypeScript. |
| `npm run build` | Create a production build. |
| `npm start` | Serve the production build locally after running `npm run build`. |

## Where to make changes

- **Pages and articles:** [`src/app/`](src/app/) groups routes by section. For example, the case-study archive lives under `src/app/(work)/case-studies/` and appears at `/case-studies`.
- **Shared UI:** [`src/components/`](src/components/) contains the navigation, homepage sections, carousels, and forms. Component styles use CSS Modules alongside Tailwind CSS 4.
- **Content:** Edit [`homeContent.ts`](src/data/homeContent.ts) for featured projects and homepage copy, [`gojiData.ts`](src/data/gojiData.ts) for navigation and footer links, or [`src/data/work/`](src/data/work/) for the case-study catalog and search data.
- **Design and media:** [`src/styles/tokens.css`](src/styles/tokens.css) defines shared colors, type, and spacing. [`public/`](public/) holds fonts, images, videos, and Rive animations.

## Deployment

Vercel deploys the repository's `main` branch to the live demo. See the [architecture guide](ARCHITECTURE.md) for the route map and component details, or the [Jira automation guide](docs/JIRA_AUTOMATION_SETUP.md) for the optional GitHub Actions workflow that turns labeled issues into tested changes.
