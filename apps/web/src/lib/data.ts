import 'server-only';
import { cache } from 'react';
import snapshot from '../../data/snapshot.json';
import { fetchFromStrapi } from './strapi';
import type { Breed, Content } from './types';

export const CONTENT_TAG = 'content';
/** Breed pages are also refreshed on publish by the Strapi webhook; this is a safety net. */
export const REVALIDATE_SECONDS = 3600;
const TIMEOUT_MS = 8000;

/**
 * Strapi first, snapshot second. The snapshot is committed, so the site still builds
 * and serves full content when the CMS is asleep, slow or down.
 */
export const getContent = cache(async (): Promise<Content> => {
  const url = process.env.STRAPI_URL;
  const token = process.env.STRAPI_READ_TOKEN;
  if (url && token) {
    try {
      const data = await fetchFromStrapi(url, token, {
        signal: AbortSignal.timeout(TIMEOUT_MS),
        next: { tags: [CONTENT_TAG], revalidate: REVALIDATE_SECONDS },
      });
      if (data.breeds.length > 0) return { source: 'cms', ...data };
    } catch (err) {
      console.warn(`[content] Strapi unavailable, using snapshot: ${(err as Error).message}`);
    }
  }
  return { source: 'snapshot', ...(snapshot as unknown as Omit<Content, 'source'>) };
});

export async function getBreeds(): Promise<Breed[]> {
  return (await getContent()).breeds;
}

export async function getBreed(slug: string): Promise<Breed | undefined> {
  return (await getBreeds()).find((b) => b.slug === slug);
}
