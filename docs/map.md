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

### Step 3: Seed data (in progress)
- Wikidata SPARQL for origin, height, weight, lifespan and image per breed. Weights missing for 10 breeds, lifespans for most.
- Wikipedia infoboxes for the gaps. Infoboxes no longer carry lifespan, so lifespan comes from Wikidata and from McMillan et al. 2024 (*Scientific Reports*, CC BY 4.0) where available.
- Commons API for each image's author and licence: all 28 are public domain or Creative Commons.
