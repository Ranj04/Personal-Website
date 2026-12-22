# Ranjiv Jithendran — Portfolio

Personal portfolio for Ranjiv Jithendran (agentic AI/ML engineer). Single-page,
dark, with a WebGL hero, a GitHub-driven project grid, and a live LinkedIn feed.

## Stack

- **Next.js 16** (App Router) + **TypeScript**
- **Tailwind CSS v4** + **shadcn/ui** (Base UI primitives)
- **Lucide** for icons; scroll reveals use CSS transitions toggled by an
  IntersectionObserver (the **Motion** package is installed but not imported yet)
- **React Three Fiber** for the hero scene (lazy, perf-gated; **drei** is
  installed but not imported yet)
- **Geist** + **JetBrains Mono** via `next/font`
- Deploys to **Vercel**; GitHub data via the REST API at build time (ISR)

## Getting started

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # production build
npm run start        # serve the production build
npm run lint
npm test             # data-layer checks (scripts/verify-projects.mts)
```

## Environment

Create `.env.local` in the project root (copy `.env.example`, which lists every
variable below):

```
GITHUB_TOKEN=your_token_here
```

- The token raises the GitHub API rate limit from 60 → 5,000 req/hr, which keeps
  builds reliable (the project list **and** each repo's README are fetched).
- For public repos **no scopes are required** — create a fine-grained token with
  read-only public access (or a classic token with no scopes). Least privilege.
- Private repos listed in `extraRepos` need a fine-grained token with access to
  those repos and read-only **Contents** + **Metadata**. Without it they're
  silently skipped.
- It's server-only and never shipped to the client. `.env*` is gitignored.
- The site still builds without a token (unauthenticated 60/hr), just rate-limited.

Optional: `NEXT_PUBLIC_SITE_URL=https://your-domain.com` to set absolute OG /
canonical / sitemap URLs when using a custom domain (on Vercel the production
URL is detected automatically). After you attach the domain in Vercel → Project
→ Settings → Domains, set this env var to that URL in Production.

Optional: `GOOGLE_SITE_VERIFICATION=...` injects the Google Search Console
meta tag. In Search Console, add the property, choose the HTML-tag method, and
paste the `content` value here (Production env in Vercel). Then submit
`https://your-domain.com/sitemap.xml`.

Optional: `APIFY_TOKEN=...` enables the **live** LinkedIn feed (see below). Without
it, the feed renders the local seed posts. It's server-only and never shipped to
the client.

## Maintaining content

### Projects (`src/data/projects.config.ts`)

Repos are pulled live from GitHub (`Ranj04`), forks/archived excluded, refreshed
hourly via ISR. Curate with this file (repo names must match GitHub exactly):

- `featured` — repos shown first, in this order (the first is the large "lead" card).
- `hidden` — repos excluded entirely.
- `liveOverrides` — manual deploy URL when a repo's GitHub `homepage` isn't set.
- `tagOverrides` — force the tech tags when README auto-detection misses.
- `descriptionOverrides` — force a card description.
- `extraRepos` — `"owner/name"` repos beyond the public `Ranj04` list: private
  repos (shown without a repo link) and team repos owned by someone else.

The site also serves `/llms.txt`, a Markdown summary (bio, contact, projects)
for AI agents and LLM crawlers, built from the same GitHub data.

Descriptions and tech tags are derived from each repo's README (GitHub
`description` → README first paragraph; tags from a keyword scan). The cleanest
way to improve a card is to improve that repo's README. The **"View Live"** button
appears only when a repo has a `homepage` (or a `liveOverrides` entry).

### Opening sequence (`src/components/intro.tsx`)

On the first load in a tab, the nav prompt types itself on a blank screen while
a brand hairline (with a small percent counter) loads across the nav's bottom
edge; the page then unrolls from under that line and the bar dissolves into the
real nav. About 1.8s in total.

- It is a timed intro, not a real progress meter: the page is prerendered, so
  there is nothing to wait on. The page renders underneath as usual.
- Pure CSS (`.intro-*` in `globals.css`, timings in the comment there), so it
  finishes without JS and never blocks clicks. Skipped under
  `prefers-reduced-motion`.
- Plays once per tab session: a tiny inline script sets `data-seen` on repeat
  loads. To replay it, open a new tab or clear `intro-seen` from sessionStorage.
- The typed text and its `steps(17)` / `17 *` width in `globals.css` must match
  the brand text in `site-nav.tsx`.

### GitHub activity (`src/components/github-activity.tsx`)

The **activity** section shows the last year of contributions: four figures
(total, active days, longest streak, best month) and a heatmap in the brand
blue. Hover, drag, or focus the graph and use the arrow keys to read a day.

- Data is the profile's contribution calendar, refreshed hourly with the page.
  With `GITHUB_TOKEN` it comes from the GraphQL API (no extra scopes needed);
  without one it falls back to parsing the public
  `github.com/users/Ranj04/contributions` page. If both fail, the section shows
  a one-line "unavailable" note.
- The API buckets days in the profile's time zone and the public page in UTC, so
  the two sources can differ by a few contributions per day.
- Private contributions count only if "Include private contributions on my
  profile" is on in GitHub's profile settings.
- Shade steps are the quartiles of active days (`levelThresholds` in
  `src/lib/contributions.ts`), so one huge day doesn't dim the rest of the year.
  Colors are the `.heat-0` … `.heat-4` classes in `globals.css`.

### LinkedIn feed (live via Apify, with local fallback)

The feed pulls live public posts from the profile via the Apify actor
`harvestapi/linkedin-profile-posts` (no-cookie: it scrapes with Apify's own
infrastructure, never the account's login, so it can't get the account
restricted). Wiring lives in `src/lib/linkedin.ts`; result is cached ~6h.

- Set `APIFY_TOKEN` (above) to enable it. Cost is ~$1.50 / 1,000 posts — pennies
  here (8 posts, refreshed a few times/day).
- Without a token, or if the call fails, it falls back to the **local seed array**
  in `src/data/linkedin-posts.ts` — so the section never goes empty. Edit that
  array to change the fallback (`id`, `date` ISO, `text`, `url`; `image`/`tags`
  optional).
- The profile must be **public** for scraping to return posts.

## Deploy (Vercel)

1. Push this repo to GitHub.
2. In Vercel: **New Project → import the repo** (framework auto-detected as Next.js).
3. Add environment variables in Project → Settings → Environment Variables
   (Production + Preview):
   - **`GITHUB_TOKEN`** (required for reliable GitHub fetches)
   - **`NEXT_PUBLIC_SITE_URL`** (set this once a custom domain is attached)
   - **`GOOGLE_SITE_VERIFICATION`** (Search Console HTML-tag `content` value)
   - **`APIFY_TOKEN`** (optional; enables the live LinkedIn feed)
4. Attach a custom domain under Settings → Domains, then deploy. ISR refreshes
   GitHub data hourly. Speed Insights and Analytics show up in the Vercel
   dashboard after production traffic.

## Project structure

```
src/
  app/            layout, page, globals.css, opengraph-image, sitemap, robots, icon, not-found
  components/     hero, hero-scene (R3F), projects, project-card, linkedin-feed,
                  github-activity, contribution-graph (heatmap), intro, site-nav,
                  site-footer, section, socials, json-ld, ui/
  data/           projects.config.ts, linkedin-posts.ts, roles.ts (current + previous roles)
  hooks/          use-capabilities.ts (reduced-motion / low-power gating)
  lib/            site.ts (URL + JSON-LD), github.ts (fetch+ISR), projects.ts (pure shaping),
                  contributions.ts (pure calendar shaping)
scripts/          verify-projects.mts (data-layer test, npm test)
                  shot.mjs (screenshots via a Chrome already running with
                    --remote-debugging-port=9222; SHOT_URL sets the page)
                  shoot.mjs (Playwright screenshots at several viewports; set
                    PW_PATH to a Playwright install, output dir as argv[2])
                  make-avatar.mjs (crops public/ranjiv-avatar.jpg; set AVATAR_SRC
                    to the source photo; uses sharp, installed with next)
```
