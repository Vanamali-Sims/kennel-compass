# Decisions

A running log of the choices made while building Kennel Compass, newest at the bottom. Each entry says what was decided, why, and what was given up. Longer write-ups live in `docs/adr/`.

| # | Date | Decision | Why | Trade-off |
|---|---|---|---|---|
| 1 | 2026-12-18 | Name the product **Kennel Compass** | Plain, describes the job (pointing you to a breed), leaves room for cats later | None of note |
| 2 | 2026-12-18 | Front end on **Vercel Hobby** (free) | Next.js host with preview deploys per pull request; the site is static plus ISR so the free tier is enough | Hobby is for non-commercial use, which fits a portfolio project |
| 3 | 2026-12-18 | Strapi on **Railway Hobby** (US$5/month) with Serverless (sleep when idle) and a $10 hard spend limit | Strapi Cloud's free plan ended July 2026; free Render/Railway instances have 512 MB, below Strapi's stated 2 GB; Railway Hobby lifts the memory cap and sleeping keeps usage inside the included $5 | First admin request after idle waits for a cold start; visitors never hit Strapi so they never see it |
| 4 | 2026-12-18 | Postgres on **Neon Free** | No expiry (Render's free Postgres expires after 30 days), 1 GB per project, scales to zero | 5-minute scale-to-zero adds a small delay on the first query after idle |
| 5 | 2026-12-18 | Images stored as **Wikimedia Commons URLs with attribution fields**, no upload provider | Avoids Cloudinary and an ephemeral-disk problem; every image needs licence and author shown anyway | Editors paste a URL rather than uploading a file |
| 6 | 2026-12-18 | Build in a cloud workspace and sync the repo to the local `pet` folder through git | Keeps hundreds of MB of `node_modules` out of OneDrive | Local folder is a git clone, so run `pnpm install` there before running anything |
| 7 | 2026-12-18 | Commits authored as **Vanamali Sims &lt;isvanamali@gmail.com&gt;**, the identity used in my other repos | Consistent history on my GitHub profile | — |
| 8 | 2026-12-18 | Secret scanning with the **gitleaks GitHub Action** rather than a downloaded binary | Runs in CI on every PR over full history; nothing downloaded and executed locally | Only runs once code is pushed |
| 9 | 2026-12-18 | Postgres pool **min 0, 10 s idle timeout** | Strapi's default keeps 2 connections open forever, so Railway never sleeps and Neon never scales down | First query after idle opens a new connection |
| 10 | 2026-12-18 | Quiz **wording and order editable in Strapi; weights stay in code** | A CMS edit can't silently change who gets recommended; weights are unit-tested | Changing a weight needs a code change and a PR |
| 11 | 2026-12-18 | Facts from **Wikidata (CC0)** first, gaps from **Wikipedia infoboxes (CC BY-SA 4.0)**, source recorded per field | Open licences, traceable; Wikidata alone was missing weights for 10 of 28 breeds | Two sources to credit |
| 12 | 2026-12-18 | Height and lifespan stored as **decimals**, lifespan optional | Some sources give a single value (e.g. 31.5 cm); Wikipedia infoboxes no longer list lifespan | A breed page can show "not recorded in our sources" |
| 13 | 2026-12-18 | Trait ratings are **my own editorial 1–5 scores**, labelled as such on the site | Breed-club ratings (e.g. AKC) are copyrighted; editorial scores are honest about being judgement | Ratings are opinion, reviewed before publishing |
| 14 | 2026-12-18 | Add a **priority** question (training partner / watchdog / quiet / no preference) with three new traits, and **merge home and yard** into one question | The all-answers reachability test showed 5 breeds could never rank first because another breed matched or beat them on every trait | Quiz stays at 10 questions; three more editorial ratings per breed |
| 15 | 2026-12-18 | Break score ties on **surplus** (how far a breed clears your minimums), not alphabetically | Two breeds that both "meet" a need are not equal if one clears it easily (e.g. Pug vs French Bulldog with young kids) | Slightly more logic in ranking |
| 16 | 2026-12-18 | Raise **Cavalier energy 2 → 3** and **Bernese trainability 3 → 4** | Each was strictly dominated by a near-identical breed; both changes match how the breeds are usually described (Cavalier is a sporting spaniel; Bernese is eager to please) | Flagged for review in the ratings table |
| 17 | 2026-12-18 | Seed Strapi from `seed.json` on bootstrap, **only when empty and inside one transaction** | Railway + Neon start empty; admin edits must never be overwritten; a failed seed must not leave half the data | Re-seeding needs an empty database |
| 18 | 2026-12-18 | **All lifespans from McMillan et al. 2024** (UK, CC BY 4.0, Supplementary Table 3) | One comparable source for all 28 breeds instead of patchy Wikidata ranges | UK population; Miniature Poodle uses the all-Poodle figure |
| 19 | 2026-12-18 | Score quiz results **in the browser** on data built into the page | Instant results and no dependency on the CMS at visit time | Breed data ships in the results page bundle (kept slim: only scoring fields, summary, watch-out, image) |
| 20 | 2026-12-18 | Fix the CI test failure by **merging forward**, not rebasing | Rewriting pushed branches needs a force-push, which was blocked; merges keep history honest | A few merge commits in branch history |
| 21 | 2026-12-18 | Local e2e runs use the **installed Chrome** (`CHROME_PATH`), CI uses Playwright's own browser | Playwright's browser download is blocked in the build workspace | Local and CI browsers differ slightly |

