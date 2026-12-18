# Map: how the build went

The plan, then what actually happened, step by step. Updated as each step finishes.

## The plan

1. Scaffold: pnpm monorepo (`apps/web`, `apps/cms`, `packages/scoring`), CI.
2. Content model in Strapi v5.
3. Seed data: ~28 breeds with sourced facts, editorial trait ratings, images with attribution, quiz questions, snapshot export.
4. Scoring package with tests.
5. Web: quiz, results, directory with URL filters, breed pages, compare.
6. SEO: metadata, OG images, JSON-LD, sitemap, revalidation route.
7. Accessibility and end-to-end: Playwright, axe, keyboard-only quiz.
8. Deploy: Railway (Strapi) + Neon (Postgres) + Vercel (web), webhook, final checks.
9. Docs: README with measured scores, AGENTS.md, ADRs.

## Log

### Step 1: Scaffold (done)
- `create-strapi@5.67.0` (TypeScript) and `create-next-app@15.5.31` (App Router, Tailwind v4) inside a pnpm 10 workspace.
- Removed the Strapi Cloud plugin; added `pg`.
- CI: lint, typecheck, unit tests, gitleaks. A first attempt to run gitleaks locally from a downloaded binary was blocked, so the scan runs as the official GitHub Action instead.
- Lint and typecheck pass for all three packages.

### Step 2: Content model (done)
- Components: `breed.traits` (8 ratings, 1–5), `breed.source`, `breed.image`, `quiz.option`.
- Types: Breed, FAQ, Quiz Question, Site Settings; draft and publish on all.
- Booted Strapi 5.67 on SQLite to check the schemas: started cleanly.
- Public role left with no permissions; the web app will read with a read-only API token.

### Step 3: Seed data (done, ratings awaiting review)
- Wikidata SPARQL for origin, height, weight, lifespan and image per breed. Weights missing for 10 breeds, lifespans for most.
- Wikipedia infoboxes for the gaps. Infoboxes no longer carry lifespan, so lifespan comes from Wikidata and from McMillan et al. 2024 (*Scientific Reports*, CC BY 4.0) where available.
- Commons API for each image's author and licence: all 28 are public domain or Creative Commons.
- PMC's download of the study's Supplementary Table 3 sits behind an anti-bot check; downloaded by hand, then read locally. It covers all 28 breeds.
- `build_seed.py` turns the source file into `seed.json`: size from weight, templated FAQs, three similar breeds by trait distance.
- Strapi bootstrap seeds an empty database in one transaction. Fresh SQLite run: 28 breeds, 84 FAQs, 10 questions, 84 similar links, all published, in about 1.5 s.
- First seed run failed: one Commons URL is over 255 characters encoded. URL fields changed to text.
- Image URLs can't be checked from the build workspace (upload.wikimedia.org not reachable); to check on the deployed site.

### Step 4: Scoring (done)
- 10 weighted dimensions, dealbreakers, surplus tie-break, reasons and a concern per breed (see `docs/adr/0002-deterministic-scoring.md`).
- First reachability run over every answer combination: 5 of 28 breeds could never rank first. Added a priority question with three traits and merged home + yard (still 10 questions). Second run: 2 still unreachable (Cavalier, Bernese); adjusted one rating each to match standard breed descriptions. Third run: all 28 reachable.
- 15 Vitest tests pass; 124,416 answer combinations checked in about 4 s.

### Step 5: Website (done)
- Data layer with Strapi first and the committed snapshot as fallback (ADR 0001).
- Pages: home, quiz, results, directory, breed pages, compare, about, 404. SEO: metadata, canonicals, OG image per breed, JSON-LD, sitemap, robots.
- Design: eucalyptus and paper palette with one wattle-yellow accent; Bricolage Grotesque and Atkinson Hyperlegible, self-hosted.
- Snags: Next.js resolved Strapi's React 18 types (fixed with a pnpm packageExtensions peer); the OG image renderer needs one text node per div.
- `next build`: 69 pages prerendered, about 111 kB first-load JS.

### Step 6: Tests (done)
- Playwright on desktop and mobile, plus axe WCAG 2.2 A/AA on 9 pages. The filter test found checkboxes that lagged behind the URL; fixed with local state.
- Local run: 39 passed, 1 skipped (desktop-only keyboard test), 0 axe violations. Same suite green in CI on PR #7.

### Git and CI
- GitHub repo created by Van; pushes needed the Claude GitHub App to be granted the new repo.
- 7 PRs merged into main, each after green CI. First CI run on main failed because vitest exits 1 with no test files; fixed with `--passWithNoTests` and merged forward (no history rewrite; a force-push was blocked).
- Vercel connector lacked team scope at first; consent link sent.

