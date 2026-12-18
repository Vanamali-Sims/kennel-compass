import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { BreedPhoto } from '@/components/BreedPhoto';
import { TraitBar } from '@/components/TraitBar';
import { getBreed, getBreeds, getContent } from '@/lib/data';
import { SITE_URL } from '@/lib/site';
import { SIZE_LABELS, TRAIT_ORDER, fmt, range } from '@/lib/traits';

export const revalidate = 3600;
export const dynamicParams = true;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getBreeds()).map((b) => ({ slug: b.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const b = await getBreed(slug);
  if (!b) return { title: 'Breed not found' };
  const title = `${b.name}: size, care and whether it suits you`;
  return {
    title,
    description: `${b.summary} Weight ${range(b.weightKgMin, b.weightKgMax, 'kg')}, from ${b.origin}.`,
    alternates: { canonical: `/breeds/${b.slug}` },
    openGraph: { title, description: b.summary, url: `/breeds/${b.slug}`, type: 'article' },
  };
}

export default async function BreedPage({ params }: Props) {
  const { slug } = await params;
  const b = await getBreed(slug);
  if (!b) notFound();
  const { breeds, siteSettings } = await getContent();
  const similar = b.similarBreeds.map((s) => breeds.find((x) => x.slug === s)).filter((x) => x !== undefined);

  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        { '@type': 'ListItem', position: 2, name: 'Breeds', item: `${SITE_URL}/breeds` },
        { '@type': 'ListItem', position: 3, name: b.name, item: `${SITE_URL}/breeds/${b.slug}` },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: b.faqs.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    },
  ];

  const facts: [string, string, string?][] = [
    ['Size', SIZE_LABELS[b.size]],
    ['Weight', range(b.weightKgMin, b.weightKgMax, 'kg')],
    ['Height at the shoulder', range(b.heightCmMin, b.heightCmMax, 'cm')],
    [
      'Lifespan',
      b.lifespanMin !== null && b.lifespanMax !== null
        ? range(b.lifespanMin, b.lifespanMax, 'years')
        : 'Not recorded',
      b.lifespanNote ?? undefined,
    ],
    ['Origin', b.origin],
  ];

  return (
    <article className="mx-auto max-w-5xl px-5 pb-10 pt-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav aria-label="Breadcrumb" className="text-sm">
        <ol className="flex flex-wrap gap-2 text-slate">
          <li>
            <Link href="/" className="underline">Home</Link> <span aria-hidden="true">/</span>
          </li>
          <li>
            <Link href="/breeds" className="underline">Breeds</Link> <span aria-hidden="true">/</span>
          </li>
          <li aria-current="page" className="text-ink">{b.name}</li>
        </ol>
      </nav>

      <header className="mt-4 grid gap-8 md:grid-cols-[1fr_1.1fr] md:items-end">
        <div>
          <h1 className="display-condensed text-5xl sm:text-6xl">{b.name}</h1>
          <p className="mt-4 max-w-[46ch] text-lg">{b.summary}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/quiz" className="btn btn-primary">
              Is it right for me? Take the quiz
            </Link>
            {similar.length > 0 && (
              <Link href={`/compare?breeds=${[b.slug, ...similar.slice(0, 2).map((s) => s.slug)].join(',')}`} className="btn btn-quiet">
                Compare with similar breeds
              </Link>
            )}
          </div>
        </div>
        <BreedPhoto image={b.image} sizes="(min-width: 768px) 50vw, 100vw" priority showCredit />
      </header>

      <div className="mt-12 grid gap-12 md:grid-cols-[1fr_1.2fr]">
        <section aria-labelledby="facts">
          <h2 id="facts" className="display-condensed text-3xl">
            At a glance
          </h2>
          <dl className="mt-4 divide-y divide-line border-y border-line">
            {facts.map(([k, v, note]) => (
              <div key={k} className="grid grid-cols-[minmax(8rem,12rem)_1fr] gap-3 py-3">
                <dt className="font-bold">{k}</dt>
                <dd>
                  <span className="tabular-nums">{v}</span>
                  {note && <span className="block text-sm text-slate">{note}</span>}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="traits">
          <h2 id="traits" className="display-condensed text-3xl">
            Traits
          </h2>
          <p className="mt-2 text-sm text-slate">{siteSettings.ratingsNote}</p>
          <dl className="mt-3">
            {TRAIT_ORDER.map((t) => (
              <TraitBar key={t} trait={t} value={b.traits[t]} />
            ))}
          </dl>
        </section>
      </div>

      <div className="mt-12 grid gap-10 md:grid-cols-2">
        <section aria-labelledby="care">
          <h2 id="care" className="display-condensed text-3xl">
            Looking after a {b.name}
          </h2>
          <p className="mt-3 max-w-[62ch]">{b.careNotes}</p>
        </section>
        <section aria-labelledby="watch" className="border-l-4 border-blossom pl-5">
          <h2 id="watch" className="display-condensed text-3xl">
            Watch out for
          </h2>
          <p className="mt-3 max-w-[62ch]">{b.watchOut}</p>
        </section>
      </div>

      {b.faqs.length > 0 && (
        <section aria-labelledby="faqs" className="mt-12">
          <h2 id="faqs" className="display-condensed text-3xl">
            Questions people ask
          </h2>
          <div className="mt-4 divide-y divide-line border-y border-line">
            {b.faqs.map((f) => (
              <details key={f.question} className="group py-3">
                <summary className="cursor-pointer list-none font-bold marker:hidden">
                  <span className="mr-2 inline-block transition-transform group-open:rotate-90" aria-hidden="true">
                    ›
                  </span>
                  {f.question}
                </summary>
                <p className="mt-2 max-w-[62ch] pl-5">{f.answer}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      {similar.length > 0 && (
        <section aria-labelledby="similar" className="mt-12">
          <h2 id="similar" className="display-condensed text-3xl">
            Similar breeds
          </h2>
          <ul className="mt-4 grid gap-6 sm:grid-cols-3">
            {similar.map((s) => (
              <li key={s.slug}>
                <Link href={`/breeds/${s.slug}`} className="group block text-ink no-underline">
                  <BreedPhoto image={s.image} sizes="(min-width: 640px) 30vw, 100vw" />
                  <span className="display-condensed mt-2 block text-xl group-hover:underline">{s.name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="sources" className="mt-12 text-sm text-slate">
        <h2 id="sources" className="font-display text-lg font-bold text-ink">
          Sources
        </h2>
        <ul className="mt-2 space-y-1">
          {b.sources.map((s) => (
            <li key={s.url}>
              <a href={s.url} className="underline">{s.label}</a> ({s.licence}): {s.covers}
            </li>
          ))}
          <li>Trait ratings, care notes and the watch-out line: Kennel Compass editorial.</li>
        </ul>
        <p className="mt-2">Lifespans are medians from a UK study of {fmt(584734)} dogs; individual dogs vary widely.</p>
      </section>
    </article>
  );
}
