# AGENTS.md

Working notes for anyone (person or coding agent) changing Kennel Compass.

## Layout
- `apps/web`: Next.js 15 App Router site (TypeScript strict, Tailwind v4).
- `apps/cms`: Strapi v5 content API. SQLite locally, Neon Postgres in production.
- `packages/scoring`: the quiz scoring. Plain TypeScript, no framework imports.
- `docs/`: `decisions.md` (running log), `map.md` (how the build went), `adr/` (longer decisions), `ratings-review.md`.

## Commands (PowerShell or bash, from the repo root)
| Task | Command |
|---|---|
| Install | `pnpm install` |
| Web dev server | `pnpm dev:web` (http://localhost:3000) |
| CMS dev server | `pnpm dev:cms` (http://localhost:1337/admin; seeds an empty SQLite DB on first run) |
| Lint / types / unit tests | `pnpm lint`, `pnpm typecheck`, `pnpm test` |
| End-to-end + axe | `pnpm --filter @kc/web build` then `pnpm test:e2e` |
| Rebuild seed from source data | `python3 apps/cms/data/build_seed.py` |
| Refresh the web snapshot | `pnpm --filter @kc/web snapshot` (from Strapi if `STRAPI_URL` + `STRAPI_READ_TOKEN` are set, else from the seed) |

## Rules that matter
1. **Scoring keys and option values are fixed in `packages/scoring/src/questions.ts`.** Strapi may reword questions and options, never change keys or values. Weights change only with a passing test and a note in ADR 0002.
2. **Every breed must be able to rank first.** The reachability test runs all answer combinations. If it fails after a ratings change, fix the model or the question set, not the test.
3. **Every fact needs a source.** Add the source and licence in `breeds.source.py`; the breed page lists it. No breed-club ratings (copyrighted). Images only from Wikimedia Commons, with author and licence.
4. **The site must work with the CMS down.** Pages read through `getContent()`, which falls back to `data/snapshot.json`. Don't fetch Strapi anywhere else.
5. **No secrets in the repo.** gitleaks runs over full history in CI.
6. **Accessibility is a gate.** axe must report 0 WCAG 2.2 A/AA violations on desktop and mobile.
7. Small commits that say what changed and why; feature branches; PRs into `main` after green CI.

## How to add a breed
1. Add an entry to `apps/cms/data/breeds.source.py`: facts with a source code per field (`WP`, `WD`, `MC`), 11 trait ratings, summary, care notes, watch-out.
2. Add its Commons image metadata to `apps/cms/data/images.source.json` (url, size, author, licence, source page).
3. `python3 apps/cms/data/build_seed.py`, then `pnpm test` (reachability must still pass).
4. In production, add it in the Strapi admin as well (the seed only runs on an empty database), then publish; the webhook refreshes the site.
5. `pnpm --filter @kc/web snapshot` and commit the snapshot.

## How to add or change a quiz question
1. Add the key and option values to `Answers` in `packages/scoring/src/types.ts` and to `DEFAULT_QUESTIONS`.
2. Add a dimension in `score.ts` with a weight in `WEIGHTS`, and document it in ADR 0002 and on `/about` (the table reads `WEIGHTS`).
3. Regenerate `apps/cms/data/questions.json` and the seed; update e2e `ANSWERS` in `apps/web/e2e/helpers.ts`.
4. `pnpm test` and `pnpm test:e2e`.

## Done checklist
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm test` pass
- [ ] `pnpm test:e2e` passes, axe 0 violations
- [ ] New facts have sources; new images have attribution
- [ ] `docs/decisions.md` updated if a choice was made
- [ ] No secrets added; `.env.example` updated if a variable was added
