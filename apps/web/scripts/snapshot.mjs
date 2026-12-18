// Refresh data/snapshot.json. With STRAPI_URL and STRAPI_READ_TOKEN set it pulls live content;
// otherwise it copies apps/cms/data/seed.json. Run: pnpm --filter @kc/web snapshot
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const out = here('../data/snapshot.json');
const { STRAPI_URL, STRAPI_READ_TOKEN } = process.env;

let content;
if (STRAPI_URL && STRAPI_READ_TOKEN) {
  const { fetchFromStrapi } = await import('../src/lib/strapi.ts');
  content = await fetchFromStrapi(STRAPI_URL, STRAPI_READ_TOKEN);
  console.log(`Pulled ${content.breeds.length} breeds from ${STRAPI_URL}`);
} else {
  const seed = JSON.parse(readFileSync(here('../../cms/data/seed.json'), 'utf8'));
  content = { siteSettings: seed.siteSettings, quizQuestions: seed.quizQuestions, breeds: seed.breeds };
  console.log(`No Strapi credentials; copied ${content.breeds.length} breeds from the CMS seed`);
}
writeFileSync(out, JSON.stringify(content, null, 2) + '\n');
