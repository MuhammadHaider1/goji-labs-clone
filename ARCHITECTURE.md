# Goji Labs · Homepage replica

The root layout provides the sticky Navbar and skip link. Each route owns its `main` landmark. The homepage includes the showreel, results, work, client logos, services, technologies, awards, partner reviews, booking CTA and footer. All `src/` and `public/` paths below are relative to `frontend/`.

## GitHub repository and production deployment

The [MuhammadHaider1/goji-labs-clone](https://github.com/MuhammadHaider1/goji-labs-clone) repository has two npm workspaces. `frontend/` contains the Next.js app and assets; `backend/` contains the server-only account API and database-backed session checks. Both share the root lockfile and deploy together.

`main` is the production branch. The connected Vercel project, `h-a1/gojilabs_replica`, reads `vercel.json` at the repository root, builds the Next.js service in `frontend/` and publishes at **<https://gojilabsreplica.vercel.app>**.

### Automated Jira → GitHub Actions → model → Vercel loop

Creating an issue labeled `ai-agent` makes Jira Automation send a `jira-task` repository dispatch to [the workflow](.github/workflows/jira-auto-deploy.yml). A manual Actions run accepts the same issue key, summary and description. Runs queue against `main`, so each task starts from the latest production source.

[The agent](.github/scripts/jira-agent.mjs) asks the configured provider (Google Gemini, Anthropic, OpenAI or Groq) for a JSON edit plan — exact-match string edits plus whole-file writes — and turns that plan into a diff itself, so the model never writes Git headers or hunk coordinates. Git resolves the result in a private index, and only regular files under `frontend/src/` can reach the checkout. The prompt keeps sections in `frontend/src/components/sections/`, uses the theme tokens, requires internal links and preserves the existing motion unless the issue requests otherwise.

Actions exports the staged tree to a disposable Node 20 build with no network or credentials. Route type generation, `tsc --noEmit` and the production build must pass before the bot commits and pushes the tested source. A no-op makes no commit; a concurrent update to `main` rejects a stale push. Vercel's Git integration picks up a successful push. Jira gets the Actions run link and the pushed SHA, changed paths and production URL, or a failure notice with the build log excerpt. A retry of the same run recognizes its published commit. See [Jira automation setup](docs/JIRA_AUTOMATION_SETUP.md) for credentials, webhook JSON and a manual test.

## Repository structure

```text
public/
├── brand/goji-labs.webp        Header mark and wordmark, one lockup
├── fonts/                      Switzer and Clash Display variable WOFF2 files
├── home/                       Homepage artwork, logos, portraits and Rive assets
├── templates/                  Template library artwork, video and animated examples
├── about/, blog/, case-studies/, guides/, industries/, use-cases/   Section artwork
└── media/                      Videos and posters
src/
├── app/
│   ├── layout.tsx              Root server layout, skip link, Navbar, title template
│   ├── globals.css             Tailwind entry point, token import, base styles and drawer scroll lock
│   ├── page.tsx                Home route (/)
│   ├── (verticals)/
│   │   ├── industries/         Directory, industry descriptions and [slug]/page.tsx
│   │   ├── use-cases/          Directory, cards and [slug]/ articles with their copy and styles
│   │   └── _components/        Awards and recognitions shared by both directories
│   ├── (services)/             services/ overview and offerings, [category]/ directories, _components/
│   ├── (work)/case-studies/    Archive, [slug]/ details and _components/
│   ├── (company)/              about/ (including faq/), blog/, careers/ and guides/
│   ├── (contact)/              book-a-call/ (including thank-you/) and contact/
│   ├── (accounts)/             Login, signup, verification, recovery and private account pages
│   ├── api/auth/[...path]/     Same-origin route for the backend workspace
│   └── (resources)/            Locations, press, templates, policy and social links
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx          Client component for desktop and mobile navigation
│   │   ├── Navbar.module.css   Header layout, control styles, breakpoints and motion
│   │   ├── ContentPage.tsx     Shared main landmark and footer wrapper
│   │   └── PlaceholderPage.tsx Main landmark for destinations with no page content yet
│   └── sections/
│       ├── HomeMain.tsx              Main landmark and section reveal observer
│       ├── HomeSections.tsx          Case studies, services, technologies, awards and reviews
│       ├── HomeSections.module.css   Homepage section layout and responsive styles
│       ├── ImpactNumbers.tsx         Viewport-triggered stats counter
│       ├── ClientStrip.tsx            Continuously scrolling client-logo cards
│       ├── HomeCarousel.tsx          Shared carousel controls for case studies and testimonials
│       ├── LoopingTrack.tsx          Bidirectional infinite track for cards and galleries
│       ├── CaseStudyCard.tsx         Linked case study with video and metric artwork
│       ├── Carousel.module.css       Track, card and carousel control styles
│       ├── HomeFooter.tsx            Let’s Talk section and footer
│       ├── HomeFooter.module.css     Booking CTA and footer styles
│       ├── HomeOverlays.tsx          Cookie dismissal and contact widget mounting
│       ├── CookieNotice.module.css   Cookie notice styles
│       ├── ContactWidget.tsx         Contact launcher and in-panel chat
│       ├── ContactWidget.module.css  Contact widget styles
│       ├── Arrow.tsx                 Shared arrow icon
│       ├── HeroSection.tsx           Home hero scroll and pointer interactions; subpage banner
│       ├── HeroShowreel.tsx          Inline video, hover state and cursor tracking
│       └── HeroSection.module.css    Hero typography, showreel framing and subpage banner
├── data/work/                  Case-study catalog, details, search and filtering
├── data/industryLabels.json    Industry names and slugs shared by Verticals and Work filters
├── data/gojiData.ts            Typed navigation tree, footer links and CTAs
├── data/homeContent.ts         Homepage copy, local artwork names and destination paths
└── styles/tokens.css           Theme values, component tokens and Tailwind theme mappings
```

The root `package.json` exposes the workspace scripts; ESLint and the lockfile are also at the root. `frontend/next.config.ts`, `frontend/postcss.config.mjs` and `frontend/tsconfig.json` configure Next.js, Tailwind CSS v4 and strict TypeScript. Next generates `frontend/next-env.d.ts`. `@/` imports resolve to `frontend/src/`.

In `src/app/(company)/guides/`, `guideArchive.json` holds the ordered cards and category memberships. `[slug]/guideArticles.json` holds the article text, contents links, and metadata. Blog and Guides share the category picker and newsletter form in `src/app/(company)/_components/`.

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
- **Hero:** Both modes share the `--hero-*` surface, text and display type tokens. The home grid and reel spacing are detailed below.
- **Borders and focus:** `--border-width`, `--indicator-width`, `--radius-control`, `--radius-panel`, `--radius-pill` and `--focus-ring` define rules, corners and keyboard outlines.
- **Typography:** `--font-body` is the page's system font stack. The Navbar and Hero use the local Switzer and Clash Display faces.
- **Tailwind:** The `@theme inline` mappings expose the same variables through utilities such as `bg-canvas`, `bg-contrast`, `text-ink`, `text-muted`, `border-line`, `bg-accent` and `font-sans`.

## Navbar reference and structure

The supplied header measurement is **61px, white, Switzer**. The three-bar SVG in the capture belongs to the mobile menu button. The published brand link uses `wp-content/uploads/2025/08/logo_2025.webp`, a 560 × 120 image containing both the mark and lettering. `Brand` renders the local copy with `next/image` at 140 × 30. The published `gojilabs_2025` theme supplies the component-level font overrides and menu layout.

| Role | Tokens in `src/styles/tokens.css` | Reference values |
| --- | --- | --- |
| Solid header | `--nav-height`, `--nav-bg`, `--nav-text`, `--nav-border` | 60px row + 1px `#EDECEC` bottom rule; white surface, black text |
| Alignment | `--nav-wide-width`, `--nav-gutter`, `--nav-mobile-gutter`, `--nav-logo-width` | Up to 1920px between the gutters; 40px desktop / 16px mobile gutters; 140px lockup |
| Type | `--nav-font`, `--nav-label-font`, `--nav-label-size`, `--nav-submenu-size` | Switzer base; 16px/500 Clash Display labels and CTA; 14px/500 Switzer desktop submenu links |
| Top links | `--nav-link-padding`, `--nav-label-leading` | 19px vertical, 16px horizontal, 22px line box; adjacent items have no extra gap |
| Desktop CTA | `--nav-text`, `--nav-bg`, `--nav-accent`, `--nav-radius`, `--nav-cta-padding` | White on black; `#DA3750` berry hover; square corners; 6px × 12px padding. The 20px diagonal arrow sits in a 24px box, 16px after the label. |
| Dropdown tiles | `--nav-menu-width`, `--nav-tile-gap`, `--nav-tile-border`, `--nav-arrow-border`, `--nav-shadow` | 1280px grid, 16px tile padding, 40px text/icon gap; `#E3E1E1` tiles with 32px `#C7C4C4` arrow boxes. Hover inverts the tile to white on black. |
| Mobile controls | `--nav-toggle-padding`, `--nav-icon-size`, `--nav-muted`, `--nav-drawer-header-height` | 24px menu glyph with 5px × 10px padding and a 1px rule; `#696767` child links; 80px masthead in the open menu |

The Navbar shows **Log in** or **My account** using a private session-status request, leaving public marketing pages statically renderable. At **783px** and wider, hovering Services, Verticals, or Company opens a full-width panel below the header. The panel has 32px vertical padding and four tile columns; from 783–1280px it uses two columns and 12px side insets. Work is a direct link.

Below 783px the closed bar has 16px block padding around the logo and hamburger. The hamburger opens a full-screen native `dialog` with the same logo, a close button, the four menu entries, and the account CTA as the final row. Only one group expands at a time. The link list scrolls independently; the modal traps focus and locks page scrolling.

Group labels retain their own URLs. Activation opens a collapsed group, and activating an open label follows its link. Space toggles the focused group; Tab reaches its children. On desktop, Escape, outside clicks, and leaving the group dismiss the panel (pointer exit preserves keyboard focus inside). Escape restores focus to the owning link when focus was in the navigation. Closing the mobile dialog resets its groups and restores focus to the opener. Both views expose `aria-controls` and `aria-expanded`, reset on route or breakpoint changes, and respect reduced motion.

## Section components

`src/components/sections/` holds homepage and reusable page sections. Keep section-specific components, styles and content alongside their routes; `_components/` holds UI used within a route group. `ImpactNumbers` counts over two seconds when each number crosses the 50% visibility threshold, with a 20px viewport margin. It restarts on re-entry; reduced-motion users see the final totals immediately.

## Case-studies carousel

`HomeCarousel` renders `LoopingTrack` for case studies and Swiper for testimonials. `LoopingTrack` starts in the middle of three repeating card sets and measures card positions with a `ResizeObserver`. Touch and trackpad retain native scrolling momentum. A mouse drag moves the cards one-to-one after 6px and suppresses the release click; arrows scroll to the adjacent card edge.

## HeroSection API and layout

`src/components/sections/HeroSection.tsx` exports a default client component and its `HeroSectionProps` discriminated union:

```ts
type HeroSectionProps =
  | { mode: "home" }
  | { mode: "subpage"; eyebrow: string; title: string; subtitle: string };
```

**Home:** `<HeroSection mode="home" />` renders the centered H1 “An AI Product Team That Thinks Beyond the Build.” over a fading geometric grid, followed directly by the showreel. The heading breaks after “That” above 600px and wraps naturally on smaller screens.

| Role | Tokens in `src/styles/tokens.css` | Reference values |
| --- | --- | --- |
| Surface and spacing | `--hero-surface`, `--hero-padding-top`, `--hero-gutter` | White; `5.5vw` top padding (`8vw` through 480px). The section has zero side and bottom padding; the intro has its own side gutters. |
| H1 | `--hero-display-font`, `--hero-title-size`, `--hero-title-weight`, `--hero-title-leading`, `--hero-title-tracking`, `--hero-text` | Clash Display, `clamp(32px, 3.8095vw, 80px)`, weight 500, line-height 1.2, tracking 1.28px, `#1F1E1E` |
| Backdrop and reel | `--hero-grid-line`, `--hero-grid-step`, `--hero-reel-gap` | Faint diagonal lines; the reel starts 8vw below the H1 (10vw through 480px). |

At **1298 CSS pixels** wide, these rules reproduce the capture: **71.39px** top padding, **49.4473px** H1 and **59.3368px** line-height.

The home H1 reads “An AI Product Team That Thinks Beyond The Build.” with a `#F04E5E` period. The gap below it is half `--hero-reel-gap`. `HeroShowreel.tsx` autoplays the muted, looping MP4 inline with `object-fit: cover` and no native controls. The centered reel starts at 86% width, capped at 1280px, with 8px corners. A passive scroll listener updates `--reel-progress` once per animation frame: the first 450px of scroll expands the reel to full bleed with square corners, and scrolling up reverses it.

The full-bleed `<canvas class="hero-video-grid">` draws a 104 × 88px lattice with a 52px stagger on odd rows and a base stroke of `rgba(15, 23, 42, 0.045)`. Mouse movement pushes vertices within 115px of the cursor. Damped springs restore their positions, and energy is multiplied by 0.91 each animation frame so the 2px coral and charcoal dots fade when the cursor stops. The canvas scales to the device pixel ratio and ignores pointer events so the **► Play Reel** pill tracks the pointer over the video.

**Subpage:** `eyebrow`, `title` and `subtitle` are required strings. They render as a left-aligned eyebrow, H1 and paragraph on the same white surface with the same display scale. Each mode labels its section with its own H1.

## Below the reel

`HomeSections.tsx` renders the published homepage content from `src/data/homeContent.ts`. Assets live in `public/home/`. Case studies and reviews use swipeable, looping tracks; case cards use portrait artwork on phones, muted previews on hover, and the original Rive metric animations with a locally bundled runtime. The technology table becomes two moving logo rows on mobile. `ClientStrip.tsx` moves the client logos left by 0.3px per frame, including on hover; the award strip pauses on hover or focus. Both allow manual scrolling with reduced motion.

`HomeMain.tsx` reveals below-the-fold content as it enters view. The footer switches from four columns to expandable groups. Its booking links use `/book-a-call`. The root layout mounts the contact launcher after cookie dismissal. Phil answers service and case-study questions from the site content and keeps the current conversation during navigation. Email and the live booking page are available for contacting the team. Consent is stored locally; the Clutch badge displays the captured rating.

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
