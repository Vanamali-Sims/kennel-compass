# ADR 0001: Strapi for content, with a committed snapshot as fallback

**Status:** accepted, 18 Dec 2026

## Context
Breeds, FAQs, quiz wording and site text should be editable by a non-developer without a deploy. The CMS runs on a host that sleeps when idle (Railway Serverless, Neon scale-to-zero) to keep cost at about US$5 a month, so it is sometimes slow to wake and could be down.

## Decision
- Strapi v5 holds the content. The web app reads it with a read-only API token; the public role has no permissions.
- Every page reads through one function, `getContent()`, which tries Strapi (8 s timeout, cached under the `content` tag) and falls back to `apps/web/data/snapshot.json`.
- The snapshot is committed and refreshed by a script, so builds never depend on the CMS being awake.
- A Strapi webhook on publish calls `/api/revalidate` (shared secret in a header), which refreshes the cache tag so edits go live without a redeploy.
- The quiz scores in the browser on data built into the page, so a visitor never waits on the CMS.

This is the same layered-fallback pattern used in Hush (database → live feed → bundled snapshot).

## Consequences
- Visitors are unaffected by CMS cold starts or outages; at worst they see the last snapshot.
- Two copies of content can drift; the snapshot script and a commit close the gap.
- Editing still needs the CMS awake, which costs a short wait after idle.
