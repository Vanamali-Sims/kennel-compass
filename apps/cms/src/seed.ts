import fs from 'node:fs';
import path from 'node:path';
import type { Core } from '@strapi/strapi';

type SeedBreed = Record<string, unknown> & {
  slug: string;
  faqs: { question: string; answer: string; order: number }[];
  similarBreeds: string[];
};

interface Seed {
  siteSettings: Record<string, string>;
  quizQuestions: Record<string, unknown>[];
  breeds: SeedBreed[];
}

/**
 * Load data/seed.json into an empty database. Runs once: if any breed exists it does nothing,
 * so edits made in the admin are never overwritten. Set SEED_ON_BOOTSTRAP=false to skip it.
 */
export async function seedIfEmpty(strapi: Core.Strapi): Promise<void> {
  if (process.env.SEED_ON_BOOTSTRAP === 'false') return;

  const existing = await strapi.documents('api::breed.breed').count({});
  if (existing > 0) return;

  const file = path.join(process.cwd(), 'data', 'seed.json');
  if (!fs.existsSync(file)) {
    strapi.log.warn(`[seed] ${file} not found, skipping`);
    return;
  }
  const seed = JSON.parse(fs.readFileSync(file, 'utf8')) as Seed;
  strapi.log.info(`[seed] Empty database: loading ${seed.breeds.length} breeds`);

  // One transaction: if anything fails, nothing is written and the next boot tries again.
  await strapi.db.transaction(async () => {
    await load(strapi, seed);
  });
  strapi.log.info('[seed] Done');
}

async function load(strapi: Core.Strapi, seed: Seed): Promise<void> {

  await strapi.documents('api::site-setting.site-setting').create({
    data: seed.siteSettings as never,
    status: 'published',
  });

  for (const q of seed.quizQuestions) {
    await strapi.documents('api::quiz-question.quiz-question').create({ data: q as never, status: 'published' });
  }

  // Pass 1: breeds and their FAQs. Pass 2: similar-breed links, once every breed has a documentId.
  const ids = new Map<string, string>();
  for (const b of seed.breeds) {
    const { faqs, similarBreeds: _similar, ...data } = b;
    const doc = await strapi.documents('api::breed.breed').create({ data: data as never, status: 'published' });
    ids.set(b.slug, doc.documentId);
    for (const f of faqs) {
      await strapi.documents('api::faq.faq').create({
        data: { ...f, breed: { connect: [doc.documentId] } } as never,
        status: 'published',
      });
    }
  }

  for (const b of seed.breeds) {
    const documentId = ids.get(b.slug)!;
    const connect = b.similarBreeds.map((s) => ids.get(s)).filter((x): x is string => Boolean(x));
    await strapi.documents('api::breed.breed').update({
      documentId,
      data: { similarBreeds: { connect } } as never,
    });
    await strapi.documents('api::breed.breed').publish({ documentId });
  }
}
