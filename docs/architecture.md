# Goji Labs · Project architecture

The root layout provides the sticky Navbar and skip link. Each route owns its `main` landmark. The homepage includes the showreel, results, work, client logos, services, technologies, awards, partner reviews, booking CTA and footer. All `src/` and `public/` paths below are relative to `frontend/`.

## GitHub repository and production deployment

The [MuhammadHaider1/goji-labs-clone](https://github.com/MuhammadHaider1/goji-labs-clone) repository has two npm workspaces. `frontend/` contains the Next.js app and assets; `backend/` owns account operations, session checks, and form submission handling. Both share the root lockfile and deploy together.

`main` is the production branch. The connected Vercel project, `h-a1/gojilabs_replica`, reads `vercel.json` at the repository root, builds the Next.js service in `frontend/` and publishes at **<https://gojilabsreplica.vercel.app>**.

### Automated Jira → GitHub Actions → model → Vercel loop

Creating an issue labeled `ai-agent` makes Jira Automation send a `jira-task` repository dispatch to [the workflow](../.github/workflows/jira-auto-deploy.yml). A manual Actions run accepts the same issue key, summary and description. Runs queue against `main`, so each task starts from the latest production source.

[The agent](../.github/scripts/jira-agent.mjs) asks the configured provider (Google Gemini, Anthropic, OpenAI or Groq) for a JSON edit plan — exact-match string edits plus whole-file writes — and turns that plan into a diff itself, so the model never writes Git headers or hunk coordinates. Git resolves the result in a private index, and only regular files under `frontend/src/` can reach the checkout. The prompt follows the route and shared component layout below, uses the theme tokens, requires internal links and preserves the existing motion unless the issue requests otherwise.

Actions exports the staged tree to a disposable Node 20 build with no network or credentials. Route type generation, `tsc --noEmit` and the production build must pass before the bot commits and pushes the tested source. A no-op makes no commit; a concurrent update to `main` rejects a stale push. Vercel's Git integration picks up a successful push. Jira gets the Actions run link and the pushed SHA, changed paths and production URL, or a failure notice with the build log excerpt. A retry of the same run recognizes its published commit. See [Jira automation setup](JIRA_AUTOMATION_SETUP.md) for credentials, webhook JSON and a manual test.

## Repository structure

```text
backend/                           Backend APIs, domain logic and DB migrations
├── src/
│   ├── auth/                      Managed Better Auth session helpers
│   ├── chat/                      Phil chat provider, storage and quota
│   ├── db/                        Pooled Postgres connection
│   ├── forms/                     Form schemas, options and persistence
│   ├── product-compass/           Template recommendation quiz logic
│   └── routes.ts                  Auth route handlers
├── migrations/                    SQL migrations
└── scripts/                       Operational scripts (configure-auth.sh)
frontend/
├── public/                        Fonts, brand assets, route artwork, videos and posters
└── src/
    ├── app/
    │   ├── layout.tsx             Skip link, navigation, site overlays and title template
    │   ├── globals.css            Tailwind entry point and global styles
    │   ├── (home)/                Home route (/) and homepage-only sections in _components/
    │   ├── (accounts)/            Login, signup, recovery and private account pages
    │   ├── (company)/             About, FAQ, Blog, Careers and Guides
    │   ├── (contact)/             Contact and booking routes
    │   ├── (resources)/           Locations, Press, templates, policies and social links
    │   ├── (services)/            Service directories and offerings
    │   ├── (verticals)/           Industry and use-case directories and detail pages
    │   ├── (work)/                Case-study archive and detail pages
    │   └── api/                   Same-origin route handlers for backend operations
    ├── components/
    │   ├── blog/                  Cards, category badges and grid shared by Blog and Press
    │   ├── forms/                 Split-page layout, booking form and shared email form
    │   ├── layout/                Navbar, ContentPage, PageMain, SiteFooter and PlaceholderPage
    │   ├── overlays/              Cookie notice and contact widget
    │   ├── sections/              Reusable sections: hero, client logos, reviews, stats, directories
    │   └── ui/                    Arrow, marquee, looping video, track and carousel controls
    ├── data/                      Navigation, shared content and the blog/ and work/ catalogs
    ├── hooks/                     Shared React hooks for forms, animation and previews
    ├── lib/                       Shared archive URLs and Rive runtime setup
    └── styles/tokens.css          Theme values and Tailwind theme mappings
docs/                              Architecture and contributor guides
.github/                           Workflows and Jira automation
```

The root `package.json` exposes the workspace scripts; ESLint and the lockfile are also at the root. `frontend/next.config.ts`, `frontend/postcss.config.mjs` and `frontend/tsconfig.json` configure Next.js, Tailwind CSS v4 and strict TypeScript. Next generates `frontend/next-env.d.ts`. `@/` imports resolve to `frontend/src/`.

Keep single-route UI, styles and content with that route. For example, `src/app/(company)/guides/guideArchive.json` holds the ordered guide cards and `[slug]/guideArticles.json` holds their article text and metadata. Blog and Guides share their category picker and newsletter in `(company)/_components/`. When another **route group** needs a component, place it in `src/components/` with its CSS Module. Press uses the shared blog cards, `src/data/blog/posts.ts`, and the same `components/forms/booking/BookingForm` as Book a Call.

## Theme tokens

Edit **`src/styles/tokens.css`** to change the site theme or individual component styles. The Navbar has its own solid-header palette and typefaces.

| Token | Default | Role |
| --- | --- | --- |
| `--bg-primary` | `#FFFFFF` | Page and raised surfaces |
| `--bg-subtle` | `#F8FAFC` | Secondary surfaces |
| `--bg-dark` | `#0B0F19` | Dark contrast surface |
| `--text-primary` | `#111827` | Primary text |
| `--text-secondary` | `#475569` | Secondary text |
| `--text-inverse` | `#FFFFFF` | Text on dark or accent surfaces |
| `--border-subtle` | `#E2E8F0` | Quiet dividers and outlines |
| `--accent-primary` | `#2563EB` | Default site focus ring |
| `--accent-hover` | `#1D4ED8` | Emphasized action state |

- **Navbar:** The `--nav-*` roles and both local `@font-face` definitions are in this file. Their reference values are listed below.
- **Hero:** Both modes share the `--hero-*` surface, text and display type tokens. The hero and showreel layout are described below.
- **Borders and focus:** `--border-width`, `--indicator-width`, `--radius-control`, `--radius-panel`, `--radius-pill` and `--focus-ring` define rules, corners and keyboard outlines.
- **Typography:** `--font-body` is the page's system font stack. The Navbar and Hero use the local Switzer and Clash Display faces.
- **Tailwind:** The `@theme inline` mappings expose the same variables through utilities such as `bg-canvas`, `bg-contrast`, `text-ink`, `text-muted`, `border-line`, `bg-accent` and `font-sans`.

## Navbar reference and structure

The supplied header measurement is **61px, white, Switzer**. The three-bar SVG in the capture belongs to the mobile menu button. The published brand link uses `wp-content/uploads/2025/08/logo_2025.webp`, a 560 × 120 image containing both the mark and lettering. `Brand` renders the local copy with `next/image` at 140 × 30. The published `gojilabs_2025` theme supplies the component-level font overrides and menu layout.

| Role | Tokens in `src/styles/tokens.css` | Reference values |
| --- | --- | --- |
| Solid header | `--nav-height`, `--nav-bg`, `--nav-text`, `--nav-border` | 60px row + 1px `#FFFFFF40` bottom rule; `#1E40AF` blue surface, white text |
| Alignment | `--nav-wide-width`, `--nav-gutter`, `--nav-mobile-gutter`, `--nav-logo-width` | Up to 1920px between the gutters; 40px desktop / 16px mobile gutters; 140px lockup |
| Type | `--nav-font`, `--nav-label-font`, `--nav-label-size`, `--nav-submenu-size` | Switzer base; 16px/500 Clash Display labels and CTA; 14px/500 Switzer desktop submenu links |
| Top links | `--nav-link-padding`, `--nav-label-leading` | 19px vertical, 16px horizontal, 22px line box; adjacent items have no extra gap |
| Desktop CTA | `--nav-text`, `--nav-bg`, `--nav-accent`, `--nav-radius`, `--nav-cta-padding` | Outlined: transparent background, 1px `currentColor` border, `--nav-text` label; `#DA3750` berry fill with white label on hover/active; square corners; 9px × 16px padding. The 20px diagonal arrow sits in a 24px box, 8px after the label, and slides 2px up-right on hover. |
| Dropdown tiles | `--nav-menu-width`, `--nav-tile-gap`, `--nav-tile-border`, `--nav-arrow-border`, `--nav-shadow` | 1280px grid, 16px tile padding, 40px text/icon gap; `#E3E1E1` tiles with 32px `#C7C4C4` arrow boxes. Hover inverts the tile to white on black. |
| Mobile controls | `--nav-toggle-padding`, `--nav-icon-size`, `--nav-muted`, `--nav-drawer-header-height` | 24px menu glyph with 5px × 10px padding and a 1px rule; `#696767` child links; 80px masthead in the open menu |

The Navbar shows **Log in** or **My account** using a private session-status request, leaving public marketing pages statically renderable. At **783px** and wider, hovering Services, Verticals, or Company opens a full-width panel below the header. The panel has 32px vertical padding and four tile columns; from 783–1280px it uses two columns and 12px side insets. Work is a direct link.

Below 783px the closed bar has 16px block padding around the logo and hamburger. The hamburger opens a full-screen native `dialog` with the same logo, a close button, the four menu entries, and the account CTA as the final row, using the same outlined style and berry hover as the desktop CTA. Only one group expands at a time. The link list scrolls independently; the modal traps focus and locks page scrolling.

Group labels retain their own URLs. Activation opens a collapsed group, and activating an open label follows its link. Space toggles the focused group; Tab reaches its children. On desktop, Escape, outside clicks, and leaving the group dismiss the panel (pointer exit preserves keyboard focus inside). Escape restores focus to the owning link when focus was in the navigation. Closing the mobile dialog resets its groups and restores focus to the opener. Both views expose `aria-controls` and `aria-expanded`, reset on route or breakpoint changes, and respect reduced motion.

## Section components

`src/app/(home)/_components/` owns the featured work, services, technology rows and awards. `src/components/sections/` holds sections that other pages can reuse, such as `PartnerReviews` on the service directories and `StatFigures` on About. `ImpactNumbers` counts over two seconds when each number crosses the 50% visibility threshold, with a 20px viewport margin. It restarts on re-entry; reduced-motion users see the final totals immediately.

## Case-studies carousel

`SectionCarousel` renders `LoopingTrack` for case studies and Swiper for testimonials. `LoopingTrack` starts in the middle of three repeating card sets and measures card positions with a `ResizeObserver`. Touch and trackpad retain native scrolling momentum. A mouse drag moves the cards one-to-one after 6px and suppresses the release click; arrows scroll to the adjacent card edge.

## HeroSection API and layout

`src/components/sections/HeroSection.tsx` exports a default client component and its `HeroSectionProps` discriminated union:

```ts
type HeroSectionProps =
  | { mode: "home" }
  | { mode: "subpage"; eyebrow: string; title: string; subtitle: string };
```

**Home:** `<HeroSection mode="home" />` renders the centered H1 “A Software Development Agency for Enterprise Teams.” over a fading geometric grid, followed by the showreel. The heading breaks after “Agency” above 600px and wraps naturally on smaller screens.

| Role | Tokens in `src/styles/tokens.css` | Reference values |
| --- | --- | --- |
| Surface and spacing | `--hero-surface`, `--hero-padding-top`, `--hero-gutter` | White; `5.5vw` top padding (`8vw` through 480px). The section has zero side and bottom padding; the intro has its own side gutters. |
| H1 | `--hero-display-font`, `--hero-title-size`, `--hero-title-weight`, `--hero-title-leading`, `--hero-title-tracking`, `--hero-text` | Clash Display, `clamp(32px, 3.8095vw, 80px)`, weight 500, line-height 1.2, tracking 1.28px, `#1F1E1E` |

At **1298 CSS pixels** wide, these rules reproduce the capture: **71.39px** top padding, **49.4473px** H1 and **59.3368px** line-height.

`HeroShowreel.tsx` autoplays the muted MP4 inline. Scrolling expands the reel to full bleed; clicking it opens the video with native playback controls. Pointer movement displaces the grid vertices, which spring back when the pointer stops. Reduced motion keeps the full-width reel and a still grid.

**Subpage:** `eyebrow`, `title` and `subtitle` are required strings. They render as a left-aligned eyebrow, H1 and paragraph on the same white surface with the same display scale. Each mode labels its section with its own H1.

## Below the reel

`HomeSections.tsx` renders homepage content from `src/data/homeContent.ts`. `src/data/work/featuredStudies.ts` selects the eight featured cards and their artwork; their text and metrics come from `caseStudyArchive.json`. Assets live in `public/home/`. Case studies and reviews use swipeable, looping tracks; case cards use portrait artwork on phones, muted previews on hover, and Rive metric animations with a locally bundled runtime. The technology table becomes two moving logo rows on mobile. `ClientStrip.tsx` moves the client logos left by 0.3px per frame, including on hover; the award strip pauses on hover or focus. Both allow manual scrolling with reduced motion.

`PageMain.tsx` reveals below-the-fold content as it enters view. The footer switches from four columns to expandable groups. Its booking links use `/book-a-call`. The root layout mounts the contact launcher after cookie dismissal. Phil answers service and case-study questions from the site content and keeps the current conversation during navigation. Email and the live booking page are available for contacting the team. Consent is stored locally; the Clutch badge displays the captured rating.

## Routing

`src/data/gojiData.ts` supplies `navigation` to both views. Every destination, including the brand and group parents, uses `next/link` with a root-relative path, so the browser stays on `localhost:3000` during local review.

| Entry | Routes |
| --- | --- |
| Goji Labs | `/` |
| Services → `/services` | AI Development → `/ai-product-development`; App & Software Development → `/software-development`; Product Design → `/ux-ui-design`; Product Strategy → `/product-management` |
| Work | `/case-studies` |
| Verticals → `/industries` | Industries → `/industries`; Use Cases → `/use-cases` |
| Company → `/about` | About Us → `/about`; Blog → `/blog`; Careers → `/careers`; Guides → `/guides` |
| Log in / My account (desktop and mobile) | `/login` or `/account`; `/book-a-call` remains public and linked from the footer and contact page |

Parenthesized folders are Next.js route groups: `src/app/(verticals)/use-cases/[slug]/page.tsx` serves `/use-cases/:slug`. To add a use case, add its card to `use-cases/useCases.json` and its article to `use-cases/[slug]/useCaseArticles.json` in that group. Each section generates its own detail routes. The industry and service detail routes also include their original bookmark URLs; unknown slugs return 404. Exact Navbar matches receive `aria-current="page"`; the berry active state also identifies the group that owns a child route.

## Local commands

Use `npm ci` to install the locked dependencies and `npm run dev` to start the app. `npm run lint`, `npm run typecheck` and `npm run build` check the foundation. `npm start` serves a production build.
