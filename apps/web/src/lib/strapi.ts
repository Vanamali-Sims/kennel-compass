import type { Breed, Content, QuizQuestionContent, SiteSettings } from './types';

/** Shared by the runtime data layer and the snapshot script, so both normalise Strapi the same way. */

const BREED_QUERY = [
  'populate[traits]=true',
  'populate[image]=true',
  'populate[sources]=true',
  'populate[faqs][fields][0]=question',
  'populate[faqs][fields][1]=answer',
  'populate[faqs][fields][2]=order',
  'populate[similarBreeds][fields][0]=slug',
  'sort=name:asc',
  'pagination[pageSize]=200',
].join('&');

type Json = Record<string, unknown>;

const num = (v: unknown): number => (typeof v === 'string' ? Number(v) : (v as number));
const numOrNull = (v: unknown): number | null => (v === null || v === undefined ? null : num(v));
const strip = <T extends Json>(o: T): T => {
  const { id: _id, documentId: _d, createdAt: _c, updatedAt: _u, publishedAt: _p, locale: _l, ...rest } = o;
  return rest as T;
};

export function normaliseBreed(raw: Json): Breed {
  const traits = strip((raw.traits ?? {}) as Json);
  const image = raw.image ? strip(raw.image as Json) : null;
  return {
    name: raw.name as string,
    slug: raw.slug as string,
    summary: raw.summary as string,
    origin: raw.origin as string,
    size: raw.size as Breed['size'],
    weightKgMin: num(raw.weightKgMin),
    weightKgMax: num(raw.weightKgMax),
    heightCmMin: num(raw.heightCmMin),
    heightCmMax: num(raw.heightCmMax),
    lifespanMin: numOrNull(raw.lifespanMin),
    lifespanMax: numOrNull(raw.lifespanMax),
    lifespanNote: (raw.lifespanNote as string | null) ?? null,
    traits: traits as unknown as Breed['traits'],
    careNotes: raw.careNotes as string,
    watchOut: raw.watchOut as string,
    image: image as unknown as Breed['image'],
    sources: ((raw.sources as Json[]) ?? []).map((s) => strip(s) as unknown as Breed['sources'][number]),
    faqs: ((raw.faqs as Json[]) ?? [])
      .map((f) => ({ question: f.question as string, answer: f.answer as string, order: num(f.order ?? 0) }))
      .sort((a, b) => a.order - b.order),
    similarBreeds: ((raw.similarBreeds as Json[]) ?? []).map((s) => s.slug as string),
  };
}

export async function fetchFromStrapi(
  baseUrl: string,
  token: string,
  init: RequestInit & { next?: { tags?: string[]; revalidate?: number | false } } = {},
): Promise<Omit<Content, 'source'>> {
  const get = async (path: string) => {
    const res = await fetch(`${baseUrl.replace(/\/$/, '')}/api/${path}`, {
      ...init,
      headers: { Authorization: `Bearer ${token}`, ...(init.headers ?? {}) },
    });
    if (!res.ok) throw new Error(`Strapi ${path.split('?')[0]} responded ${res.status}`);
    return (await res.json()) as { data: unknown };
  };

  const [breeds, questions, settings] = await Promise.all([
    get(`breeds?${BREED_QUERY}`),
    get('quiz-questions?populate[options]=true&sort=order:asc&pagination[pageSize]=50'),
    get('site-setting'),
  ]);

  return {
    breeds: (breeds.data as Json[]).map(normaliseBreed),
    quizQuestions: (questions.data as Json[]).map((q) => ({
      key: q.key as string,
      prompt: q.prompt as string,
      helpText: (q.helpText as string | null) ?? null,
      order: num(q.order),
      options: ((q.options as Json[]) ?? []).map((o) => ({
        label: o.label as string,
        value: o.value as string,
        helpText: (o.helpText as string | null) ?? null,
      })),
    })) as QuizQuestionContent[],
    siteSettings: strip(settings.data as Json) as unknown as SiteSettings,
  };
}
