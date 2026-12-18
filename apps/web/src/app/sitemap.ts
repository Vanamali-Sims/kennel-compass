import type { MetadataRoute } from 'next';
import { getBreeds } from '@/lib/data';
import { SITE_URL } from '@/lib/site';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const breeds = await getBreeds();
  const pages = ['', '/quiz', '/breeds', '/compare', '/about'].map((p) => ({
    url: `${SITE_URL}${p}`,
    changeFrequency: 'weekly' as const,
    priority: p === '' ? 1 : 0.8,
  }));
  return [
    ...pages,
    ...breeds.map((b) => ({ url: `${SITE_URL}/breeds/${b.slug}`, changeFrequency: 'monthly' as const, priority: 0.7 })),
  ];
}
